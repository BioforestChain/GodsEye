import { wrapResult } from '../helpers/wrapResult'
import { Injectable, bindThis } from '@bfchain/util'
import { BaseUtil } from '../helpers/utils/baseUtil'
import * as path from 'path'
import * as fs from 'fs'
import { logger } from '../logger'
import { GensisBlockInfoDB } from '../db/gensisBlockInfoDB'
import { ChainDataAnalysisResultDB } from '../db/chainDataAnalysisResultDB'
import { VersionDB } from '../db/versionDB'
import { UserDB } from '../db/userDB'
import { coreHelper, licenseHelper } from '../helpers/coreFactory'
import { RESPONSE_CODE, ROLE, VERSION_USE, IMPORT_STATUS, ANALYZE_CHAIN_DATA_FUNCTION_NAME } from '../common'
import { CacheHelper } from '../helpers/cacheHelper'
import { NodeManageConfigDB } from '../db/nodeManageConfigDB'
import { CustomError, BadRequestError } from '../helpers/moduleError/customError'
import { NODE_MANAGE_DEFAULT_CONFIG } from '../helpers/nodeManageDefaultConfig'
import { configHelper } from '../helpers/config/configHelper'
import { MongoTools } from '../helpers/mongoTools'
import { ChainDataQueryApi } from '../helpers/chainDataQuery/chainDataQueryApi'
import { Stream } from 'nodemailer/lib/xoauth2'

@Injectable()
export class LocalOp {
    constructor(
        private __gensisBlockInfoDB: GensisBlockInfoDB,
        private __userDB: UserDB,
        private __versionDB: VersionDB,
        private __nodeManageConfigDB: NodeManageConfigDB,
        private __baseUtil: BaseUtil,
        private __cacheHelper: CacheHelper,
        private __mongoTools: MongoTools,
        private __chainDataQueryApi: ChainDataQueryApi,
        private __chainDataAnalysisResultDB: ChainDataAnalysisResultDB
    ) {}

    /**
     * 添加链
     * @param ctx
     */
    @bindThis
    async addChain(ctx: KoaContext) {
        const genesisBlockFile = ctx.request.files!['genesisBlock']
        const licenseFile = ctx.request.files!['license']
        const genesisBlockString = fs.readFileSync(genesisBlockFile.path, 'utf-8')
        const licenseString = fs.readFileSync(licenseFile.path, 'utf-8')
        let genesisBlockJson
        let licenseJson
        try {
            genesisBlockJson = JSON.parse(genesisBlockString)
            licenseJson = JSON.parse(licenseString)
        } catch (e) {
            throw new CustomError(RESPONSE_CODE.CHAIN_CHECK_FAIL, e)
        }
        if (genesisBlockJson.magic) {
            const gensisBlockInfo = await this.__gensisBlockInfoDB.getOneData(
                { 'gensisBlock.magic': genesisBlockJson.magic },
                {},
                { _id: 0, 'gensisBlock.magic': 1 }
            )
            if (gensisBlockInfo) throw new CustomError(RESPONSE_CODE.CHAIN_ALREADY_EXIST)
        }
        try {
            const bfchainCore = coreHelper.getBfchainCore(genesisBlockJson)
            const genesisBlock = await bfchainCore.block.recombineBlock(genesisBlockJson)

            const factory = bfchainCore.block.getBlockFactoryFromHeight(genesisBlock.height)
            await factory.verify(genesisBlock)
            licenseHelper.verify(licenseJson, bfchainCore.keypairHelper)
            licenseHelper.isMatch(licenseJson, genesisBlockJson)
        } catch (e) {
            throw new CustomError(RESPONSE_CODE.CHAIN_CHECK_FAIL, e)
        }

        const configDoc = new this.__nodeManageConfigDB.model({ magic: genesisBlockJson.magic, name: 'default', config: NODE_MANAGE_DEFAULT_CONFIG })
        await configDoc.save()
        const uid = ctx.userInfo!.uid
        const doc = new this.__gensisBlockInfoDB.model({ gensisBlock: genesisBlockJson, license: licenseJson, creator: uid })
        await doc.save()

        //存到数据库,然后删除
        for (const filename in ctx.request.files) {
            const file = ctx.request.files[filename]
            logger.info(`apiTag:${ctx.apiTag}, delete upload file ${file.path}`)
            if (fs.existsSync(file.path)) fs.unlinkSync(file.path)
        }

        ctx.body = wrapResult(RESPONSE_CODE.NORMAL)
    }

    /**
     * 查看链列表
     * @param ctx
     */
    @bindThis
    async getChainList(ctx: KoaContext) {
        const query = ctx.request.query
        const { role, bindingMagics } = ctx.userInfo!
        //除了超管,其他人只能看到自己绑定的链
        if (role !== ROLE.SUPER_ADMIN) {
            query['gensisBlock.magic'] = { $in: bindingMagics }
        }
        const offset = Number.isInteger(parseInt(query.offset)) ? parseInt(query.offset) : 0
        const limit = Number.isInteger(parseInt(query.limit)) ? parseInt(query.limit) : 10
        delete query['offset']
        delete query['limit']
        const infos = await this.__gensisBlockInfoDB.getChainList(query, { createdAt: -1 }, offset, limit)
        for (let info of infos) {
            const user = await this.__userDB.model.findOne({ bindingMagics: info.magic, role: ROLE.ADMIN }, { _id: 0, email: 1, name: 1 }).lean()
            if (user) info.manager = user
        }
        const count = await this.__gensisBlockInfoDB.getCounts(query)
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, { count, infos })
    }

    /**
     * 查看链
     */
    @bindThis
    async getChain(ctx: KoaContext) {
        const query = ctx.request.query
        const info = await this.__gensisBlockInfoDB.getOneData({ 'gensisBlock.magic': query.magic }, {}, { _id: 0 })
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, info)
    }

    /**
     * 删除链
     * @param ctx
     */
    @bindThis
    async deleteChain(ctx: KoaContext) {
        const query = ctx.request.body
        await this.__nodeManageConfigDB.dbDelete({ magic: query.magic })
        const result = await this.__gensisBlockInfoDB.dbDelete({ 'gensisBlock.magic': query.magic })
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL)
    }

    /**
     * 获取链的自定义配置
     * @param ctx
     */
    @bindThis
    async getChainCustomConfig(ctx: KoaContext) {
        const { magic, name } = ctx.request.query
        const { bindingMagics } = ctx.userInfo!
        if (!bindingMagics.includes(magic)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION)
        const result = await this.__nodeManageConfigDB.model.findOne({ magic, name }, { _id: 0, magic: 1, name: 1, config: 1 })
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, result)
    }

    /**
     * 设置链的自定义配置
     * @param ctx
     */
    @bindThis
    async setChainCustomConfig(ctx: KoaContext) {
        const { magic, name, config } = ctx.request.body
        const { bindingMagics } = ctx.userInfo!
        if (!bindingMagics.includes(magic)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION)
        const result = await this.__nodeManageConfigDB.model.findOne({ magic, name }, { _id: 0, config: 1 })
        if (!result) throw new BadRequestError(ctx, RESPONSE_CODE.CHAIN_CUSTOM_CONFIG_NOT_EXIST)
        this.__baseUtil.mergeO2ToO1(result.config, config)
        await this.__nodeManageConfigDB.model.updateOne({ magic, name }, { $set: { config: result.config } })
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL)
    }

    /**
     * 绑定链
     * @param ctx
     */
    @bindThis
    async bindChainBatch(ctx: KoaContext) {
        const { bindDatas } = ctx.request.body
        const { role, bindingMagics } = ctx.userInfo!
        const func = async (email: string, magic: string) => {
            const targetUser = await this.__userDB.model.findOne({ email }, { _id: 0, role: 1 })
            if (!targetUser) throw new BadRequestError(ctx, RESPONSE_CODE.USER_NOT_EXIST)
            const targetRole = targetUser.role
            try {
                if (role === ROLE.SUPER_ADMIN) {
                    if (targetRole !== ROLE.ADMIN) throw 'should be admin'
                } else if (role === ROLE.ADMIN) {
                    if (targetRole !== ROLE.USER) throw 'should be user'
                    if (!bindingMagics.includes(magic)) throw 'should be my bindingMagics'
                } else {
                    throw `your role wrong`
                }
            } catch (e) {
                throw new BadRequestError(ctx, RESPONSE_CODE.PERMISSION_DENIED, e)
            }
            const chain = await this.__gensisBlockInfoDB.model.findOne({ 'gensisBlock.magic': magic }, { _id: 0 })
            if (!chain) throw new BadRequestError(ctx, RESPONSE_CODE.CHAIN_NOT_EXIST)
            if (targetRole === ROLE.ADMIN) {
                //如果对管理员操作,需要把原来绑定这个链的管理员给自动解绑了
                await this.__userDB.model.updateOne({ bindingMagics: magic, role: ROLE.ADMIN }, { $pull: { bindingMagics: magic } })
                await this.__userDB.model.updateOne({ email }, { $set: { bindingMagics: [magic] } })
            } else if (targetRole === ROLE.USER) {
                await this.__userDB.model.updateOne({ email }, { $push: { bindingMagics: magic } })
            }
            return email
        }
        const promiseArr = []
        for (let email in bindDatas) {
            promiseArr.push(func(email, bindDatas[email]))
        }
        await Promise.all(promiseArr)
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL)
    }

    /**
     * 解绑链
     * @param ctx
     */
    @bindThis
    async unbindChainBatch(ctx: KoaContext) {
        const { unbindDatas } = ctx.request.body
        const { role, bindingMagics } = ctx.userInfo!
        const func = async (email: string, magic: string) => {
            const targetUser = await this.__userDB.model.findOne({ email }, { _id: 0, role: 1 })
            if (!targetUser) throw new BadRequestError(ctx, RESPONSE_CODE.USER_NOT_EXIST)
            const targetRole = targetUser.role
            try {
                if (role === ROLE.SUPER_ADMIN) {
                    if (targetRole !== ROLE.ADMIN) throw 'should be admin'
                } else if (role === ROLE.ADMIN) {
                    if (targetRole !== ROLE.USER) throw 'should be user'
                    if (!bindingMagics.includes(magic)) throw 'should be my bindingMagics'
                } else {
                    throw `your role wrong`
                }
            } catch (e) {
                throw new BadRequestError(ctx, RESPONSE_CODE.PERMISSION_DENIED, e)
            }
            const chain = await this.__gensisBlockInfoDB.model.findOne({ 'gensisBlock.magic': magic }, { _id: 0 })
            if (!chain) throw new BadRequestError(ctx, RESPONSE_CODE.CHAIN_NOT_EXIST)
            if (targetRole === ROLE.ADMIN) {
                await this.__userDB.model.updateOne({ email }, { $pull: { bindingMagics: magic } })
            } else if (targetRole === ROLE.USER) {
                await this.__userDB.model.updateOne({ email }, { $pull: { bindingMagics: magic } })
            }
            return email
        }
        const promiseArr = []
        for (let email in unbindDatas) {
            promiseArr.push(func(email, unbindDatas[email]))
        }
        await Promise.all(promiseArr)
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL)
    }

    /**
     * 获取版本信息
     */
    @bindThis
    async getVersion(ctx: KoaContext) {
        const { os, use, version, magic } = ctx.request.query
        const versionInfo = await this.__versionDB.getVersion(version, use, os, magic)
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, versionInfo)
    }

    /**
     * 获取最新版本信息
     */
    @bindThis
    async getLatestVersion(ctx: KoaContext) {
        const { os, use, magic } = ctx.request.query
        const versionInfo = await this.__versionDB.getLatestVersion(use, os, magic)
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, versionInfo)
    }

    /**
     * 上传安装包
     */
    @bindThis
    async postPackage(ctx: KoaContext) {
        const { version, packageType, os, use, versionType, content, height, magic } = ctx.request.body
        const useDir = use === VERSION_USE.UPGRADE ? 'upgrade' : 'bfchain'
        if (use === VERSION_USE.BFCHAIN && !magic) throw new BadRequestError(ctx, RESPONSE_CODE.COMMON_REQUEST_ARGS_UNQUALIFIED, `magic should be a string`)
        const versionFormatStr = this.__baseUtil.getVersion(version)
        const fileSaveRootPath = path.join(process.cwd(), `/packages/${os}/${useDir}${use === VERSION_USE.UPGRADE ? '' : '/' + magic}/${versionFormatStr}/`)
        const packageSavePath = path.join(fileSaveRootPath, './package')
        const pictureSavePath = path.join(fileSaveRootPath, './picture')
        try {
            const { bindingMagics, name } = ctx.userInfo!
            if (use === VERSION_USE.BFCHAIN && !bindingMagics.includes(magic)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION)
            const versionNumber = this.__baseUtil.getVersionNumber(version)
            const isExistVersion = await this.__versionDB.model.findOne({ os, use, versionNumber }, { _id: false, versionNumber: 1 })
            if (isExistVersion) throw new BadRequestError(ctx, RESPONSE_CODE.VERSION_ALREADY_EXIST, `version:${version} use:${use} os:${os} already exist`)
            const packageFiles = ctx.request.files!['packageFiles'] as any
            const pictures = ctx.request.files!['pictures'] as any
            const errorFiles = []
            const files = []
            let totalSize = 0
            if (!fs.existsSync(packageSavePath)) fs.mkdirSync(packageSavePath, { recursive: true })
            if (!fs.existsSync(pictureSavePath)) fs.mkdirSync(pictureSavePath, { recursive: true })

            for (const file of packageFiles) {
                const filenameSuffix = this.__baseUtil.getFilenameSuffix(file.name)
                if (filenameSuffix !== '.zip') errorFiles.push(file.name)
                fs.renameSync(file.path, path.join(packageSavePath, file.name))
                files.push({ size: file.size, hash: file.hash!, name: file.name })
                totalSize += file.size
            }
            if (errorFiles.length) {
                throw new BadRequestError(ctx, RESPONSE_CODE.PACKAGE_FILE_ILLEGAL, `${errorFiles.join(',')} not zip file`)
            }
            const images = []
            const errorPictures = []
            for (let i = 0; i < pictures.length; i++) {
                const file = pictures[i]
                const filenameSuffix = this.__baseUtil.getFilenameSuffix(file.name)
                if (filenameSuffix !== '.jpg' && filenameSuffix !== '.png') errorPictures.push(file.name)
                fs.renameSync(file.path, path.join(pictureSavePath, file.name))
                images.push(file.name)
            }
            if (errorPictures.length) {
                throw new BadRequestError(ctx, RESPONSE_CODE.PICTURE_FILE_ILLEGAL, `${errorPictures.join(',')} not png or jpg file`)
            }
            const versionDoc = new this.__versionDB.model({
                id: this.__baseUtil.uuidv1(),
                content,
                os,
                use,
                versionType,
                packageType,
                version: versionFormatStr,
                height,
                totalSize,
                files,
                versionNumber,
                magic,
                uploaderName: name,
                images,
            })
            await versionDoc.save()
            ctx.body = wrapResult(RESPONSE_CODE.NORMAL)
        } catch (e) {
            this.__baseUtil.deleteDir(fileSaveRootPath)
            throw e
        }
    }

    @bindThis
    async getVersionList(ctx: KoaContext) {
        const query = Object.assign({}, ctx.request.query)
        const offset = Number.isInteger(parseInt(query.offset)) ? parseInt(query.offset) : 0
        const limit = Number.isInteger(parseInt(query.limit)) ? parseInt(query.limit) : 10
        delete query['offset']
        delete query['limit']
        const infos = await this.__versionDB.getDataByOffsetAndLimit(query, { _id: 0 }, {}, offset, limit)
        const count = await this.__versionDB.getCounts(query)
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, { count, infos })
    }

    // @bindThis
    // async updateVersion(ctx: KoaContext) {
    //     const body = Object.assign({}, ctx.request.body)
    //     const updateData = { i18n: { description: { 'zh-Hans': body.description }, content: { 'zh-Hans': body.content } } }
    //     await this.__versionDB.dbUpdate({ id: body.id }, { $set: updateData })
    //     ctx.body = wrapResult(HTTP_STATUS_CODE.OK, '', { status: 1, msg: 'update version success' })
    // }

    /**
     * 删除版本和安装包
     * @param ctx
     */
    @bindThis
    async deleteVersion(ctx: KoaContext) {
        const { id } = ctx.request.body
        const versionInfo = await this.__versionDB.model.findOneAndDelete({ id })
        if (versionInfo) {
            const { use, os, magic, version } = versionInfo
            const { bindingMagics } = ctx.userInfo!
            if (magic && !bindingMagics.includes(magic)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION)
            const versionFormatStr = this.__baseUtil.getVersion(version)
            const useDir = use === VERSION_USE.UPGRADE ? 'upgrade' : 'bfchain'
            const fileSaveRootPath = path.join(process.cwd(), `/packages/${os}/${useDir}${use === VERSION_USE.UPGRADE ? '' : '/' + magic}/${versionFormatStr}/`)
            this.__baseUtil.deleteDir(fileSaveRootPath)
        }
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL)
    }

    /**
     * 下载更新包
     */
    @bindThis
    async getPackage(ctx: KoaContext) {
        const { use, version, filename, os, magic } = ctx.request.query

        // 获取对应版本
        const versionInfo = await this.__versionDB.getVersion(version, use, os, magic)
        if (!versionInfo) throw new BadRequestError(ctx, RESPONSE_CODE.VERSION_NOT_EXIST)
        const useDir = use === VERSION_USE.UPGRADE ? 'upgrade' : 'bfchain'
        const versionFormatStr = this.__baseUtil.getVersion(version)
        const filePath = path.join(
            process.cwd(),
            `/packages/${os}/${useDir}${use === VERSION_USE.UPGRADE ? '' : '/' + magic}/${versionFormatStr}/package/${filename}`
        )
        if (!fs.existsSync(filePath)) {
            logger.error(`err requst filePath:${filePath}`)
            throw new CustomError(RESPONSE_CODE.FILE_NOT_EXIST, `err requst filePath:${filePath}`)
        }
        const fullPath = path.resolve(filePath)

        //send file
        ctx.type = 'application/x-zip-compressed'
        const startPos = this.__baseUtil.getHttpRangeStart(ctx.headers.range)
        ctx.body = fs.createReadStream(fullPath, { start: startPos })
    }

    /**
     * 获取图片
     */
    @bindThis
    async getVersionImage(ctx: KoaContext) {
        const { use, version, filename, os, magic } = ctx.request.query

        // 获取对应版本
        const versionInfo = await this.__versionDB.getVersion(version, use, os, magic)
        if (!versionInfo) throw new BadRequestError(ctx, RESPONSE_CODE.VERSION_NOT_EXIST)
        const useDir = use === VERSION_USE.UPGRADE ? 'upgrade' : 'bfchain'
        const versionFormatStr = this.__baseUtil.getVersion(version)
        const filePath = path.join(
            process.cwd(),
            `/packages/${os}/${useDir}${use === VERSION_USE.UPGRADE ? '' : '/' + magic}/${versionFormatStr}/picture/${filename}`
        )
        if (!fs.existsSync(filePath)) {
            logger.error(`err requst filePath:${filePath}`)
            throw new CustomError(RESPONSE_CODE.FILE_NOT_EXIST, `err requst filePath:${filePath}`)
        }
        const fullPath = path.resolve(filePath)

        //send file
        ctx.type = fullPath.endsWith('.jpg') ? 'image/jpeg' : 'image/png'
        ctx.body = fs.createReadStream(fullPath)
    }

    /**
     * 获取最新的数据文件
     * @param ctx
     */
    @bindThis
    async getLatestChainDataInfo(ctx: KoaContext) {
        const { magic } = ctx.request.query
        const { bindingMagics } = ctx.userInfo!
        if (!bindingMagics.includes(magic)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION)
        this.__baseUtil.forceMkdir(configHelper.chainDataPath)
        const dataZipPath = path.join(configHelper.chainDataPath, `${magic}.zip`)
        let resData = null
        if (fs.existsSync(dataZipPath)) {
            resData = fs.statSync(dataZipPath)
        }
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, resData)
    }

    /**
     * 导入数据文件
     * @param ctx
     */
    @bindThis
    async importChainData(ctx: KoaContext) {
        const { magic } = ctx.request.body
        const { bindingMagics } = ctx.userInfo!
        if (!bindingMagics.includes(magic)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION)
        let importStatusCache: Map<string, boolean> = new Map()
        const cacheName = CacheHelper.NAMES.IMPORT_CHAIN_DATA_STATUS
        if (this.__cacheHelper.getData(cacheName)) importStatusCache = this.__cacheHelper.getData(cacheName)
        if (importStatusCache && importStatusCache.get(magic)) throw new CustomError(RESPONSE_CODE.ALREADY_IN_IMPORT)
        importStatusCache.set(magic, true)
        this.__cacheHelper.setCache(cacheName, importStatusCache)
        try {
            const dataZipPath = path.join(configHelper.chainDataPath, `${magic}.zip`)
            if (!fs.existsSync(dataZipPath)) {
                throw new BadRequestError(ctx, RESPONSE_CODE.FILE_NOT_EXIST)
            }
            const unzipPath = path.join(configHelper.chainDataPath, magic)
            if (fs.existsSync(unzipPath)) this.__baseUtil.deleteDir(unzipPath)
            //先返回成功吧
            ctx.body = wrapResult(RESPONSE_CODE.NORMAL)
            await this.__baseUtil.unzip(dataZipPath, unzipPath)
            await this.__mongoTools.mongoRestore(magic, unzipPath)
            logger.info(`import finish,delete file begin`)
            fs.unlink(dataZipPath, err => {
                if (err) {
                    return logger.error(`unlink ${dataZipPath} err,`, err)
                }
                this.__baseUtil.deleteDir(unzipPath)
                logger.info(`import finish,delete file finish`)
            })
            const cacheData: Map<string, boolean> = this.__cacheHelper.getData(cacheName)
            cacheData.delete(magic)
        } catch (e) {
            const cacheData: Map<string, boolean> = this.__cacheHelper.getData(cacheName)
            cacheData.delete(magic)
            throw e
        }
    }

    /**
     * 获取当前导入数据进行状态
     */
    @bindThis
    async getImportStatus(ctx: KoaContext) {
        const { magic } = ctx.request.query
        const { bindingMagics } = ctx.userInfo!
        if (!bindingMagics.includes(magic)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION)
        const cacheName = CacheHelper.NAMES.IMPORT_CHAIN_DATA_STATUS
        let status = IMPORT_STATUS.NO_IMPORTED_AND_CAN_NOT
        if (this.__cacheHelper.getData(cacheName)) {
            const importStatusCache = this.__cacheHelper.getData(cacheName)
            if (importStatusCache && importStatusCache.get(magic)) {
                status = IMPORT_STATUS.IN_THE_IMPORT
            } else {
                const height = await this.__chainDataQueryApi.getChainHeight(magic)
                const dataZipPath = path.join(configHelper.chainDataPath, `${magic}.zip`)
                const fileExist = fs.existsSync(dataZipPath)
                if (height && fileExist) status = IMPORT_STATUS.IMPORTED_AND_CAN_UPDATE
                else if (height && !fileExist) status = IMPORT_STATUS.IMPORTED_AND_NO_UPDATE
                else if (!height && fileExist) status = IMPORT_STATUS.NO_IMPORTED_AND_CAN
            }
        }
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, status)
    }

    @bindThis
    async analyzeAssets(ctx: KoaContext) {
        const { magic, address, startHeight, endHeight, offset, limit } = ctx.request.query
        const { bindingMagics } = ctx.userInfo!
        if (!bindingMagics.includes(magic)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION)
        const result = await this.__chainDataQueryApi.analyzeChainData(
            [magic, address, startHeight, endHeight],
            ANALYZE_CHAIN_DATA_FUNCTION_NAME.ANALYZE_ASSETS,
            offset,
            limit
        )
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, result)
    }

    @bindThis
    async analyzeAwardDetail(ctx: KoaContext) {
        const { magic, address, startHeight, endHeight, offset, limit } = ctx.request.query
        const { bindingMagics } = ctx.userInfo!
        if (!bindingMagics.includes(magic)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION)
        const result = await this.__chainDataQueryApi.analyzeChainData(
            [magic, address, startHeight, endHeight],
            ANALYZE_CHAIN_DATA_FUNCTION_NAME.ANALYZE_AWARD_DETAIL,
            offset,
            limit
        )
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, result)
    }

    @bindThis
    async analyzeDropBlock(ctx: KoaContext) {
        const { magic, startHeight, endHeight, offset, limit } = ctx.request.query
        const { bindingMagics } = ctx.userInfo!
        if (!bindingMagics.includes(magic)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION)
        const result = await this.__chainDataQueryApi.analyzeChainData(
            [magic, startHeight, endHeight],
            ANALYZE_CHAIN_DATA_FUNCTION_NAME.ANALYZE_DROP_BLOCK,
            offset,
            limit
        )
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, result)
    }

    @bindThis
    async analyzeQueryTransaction(ctx: KoaContext) {
        const { magic, startHeight, endHeight, signature, senderId, recipientId, type, offset, limit } = ctx.request.query
        const { bindingMagics } = ctx.userInfo!
        if (!bindingMagics.includes(magic)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION)
        const result = await this.__chainDataQueryApi.analyzeChainData(
            [magic, startHeight, endHeight, signature, senderId, recipientId, type],
            ANALYZE_CHAIN_DATA_FUNCTION_NAME.ANALYZE_QUERY_TRANSACTION,
            offset,
            limit
        )
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, result)
    }

    @bindThis
    async analyzeAward(ctx: KoaContext) {
        const { magic, startRound, endRound, offset, limit } = ctx.request.query
        const { bindingMagics } = ctx.userInfo!
        if (!bindingMagics.includes(magic)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION)
        const result = await this.__chainDataQueryApi.analyzeChainData(
            [magic, startRound, endRound],
            ANALYZE_CHAIN_DATA_FUNCTION_NAME.ANALYZE_AWARD,
            offset,
            limit
        )
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, result)
    }

    @bindThis
    async getChainHeight(ctx: KoaContext) {
        const { magic } = ctx.request.query
        const { bindingMagics } = ctx.userInfo!
        if (!bindingMagics.includes(magic)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION)
        const result = await this.__chainDataQueryApi.getChainHeight(magic)
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, result)
    }

    @bindThis
    async queryTransactionBySignature(ctx: KoaContext) {
        const { magic, signature } = ctx.request.query
        const { bindingMagics } = ctx.userInfo!
        if (!bindingMagics.includes(magic)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION)
        const result = await this.__chainDataQueryApi.queryTransactionBySignature(magic, signature)
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, result)
    }

    @bindThis
    async exportChainDataAnalysisResult(ctx: KoaContext) {
        const { id } = ctx.request.query
        const { bindingMagics } = ctx.userInfo!
        const chainDataAnalysisResultInfo = await this.__chainDataAnalysisResultDB.model.findById(id)
        if (!chainDataAnalysisResultInfo) throw new CustomError(RESPONSE_CODE.DATA_NOT_EXIST_OR_LOSE_EFFICACY)
        const magic = chainDataAnalysisResultInfo.queryString.split('_')[0]
        if (!bindingMagics.includes(magic)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION)
        ctx.type = 'application/json'
        ctx.set('Content-Disposition', `attachment;filename=${chainDataAnalysisResultInfo.queryString}.json`)
        ctx.body = JSON.stringify(chainDataAnalysisResultInfo.results, null, 4)
    }
    // /**
    //  * 上传更新包
    //  */
    // @bindThis
    // async postPackage(ctx: KoaContext) {
    //     try {
    //         const body = ctx.request.body
    //         const isExistVersion = await this.__versionDB.getVersion(body.version, body.use, body.os)
    //         if (isExistVersion) {
    //             ctx.status = HTTP_STATUS_CODE.BAD_REQUEST
    //             throw new Error(`version:${body.version} use:${body.use} os:${body.os} already exist`)
    //         }
    //         const files = []
    //         let totalSize: number = 0
    //         const versionFormatStr = baseUtil.getVersion(body.version)
    //         const useDir = body.use === 1 ? 'bfchain' : 'upgrade'
    //         const fileSavePath = path.join(process.cwd(), `/packages/${body.os}/${useDir}/${versionFormatStr}/`)
    //         if (!fs.existsSync(fileSavePath)) {
    //             fs.mkdirSync(fileSavePath, { recursive: true })
    //         }
    //         const errorFiles = []
    //         for (const filename in ctx.request.files) {
    //             const file = ctx.request.files[filename]
    //             if (!file.name.endsWith('.zip')) errorFiles.push(file.name)
    //             fs.renameSync(file.path, path.join(fileSavePath, file.name))
    //             files.push({ size: file.size, hash: file.hash!, name: file.name })
    //             totalSize += file.size
    //         }
    //         if (errorFiles.length) {
    //             throw new Error(`${errorFiles.join(',')} not zip file`)
    //         }
    //         const versionInfo: BFChainGodEyesMongoModel.VersionInfoInsertModel = {
    //             id: uuidv1(),
    //             i18n: { content: { 'zh-Hans': body.content }, description: { 'zh-Hans': body.description } },
    //             os: body.os,
    //             use: body.use,
    //             type: body.type,
    //             version: versionFormatStr,
    //             height: body.height,
    //             totalSize,
    //             files,
    //             versionNumber: baseUtil.getVersionNumber(body.version),
    //         }
    //         await this.__versionDB.dbInsert([versionInfo])
    //         ctx.body = wrapResult(HTTP_STATUS_CODE.OK, '', { status: 1, msg: 'upload package success' })
    //     } catch (e) {
    //         if (ctx.request.files) {
    //             for (const filename in ctx.request.files) {
    //                 const file = ctx.request.files[filename]
    //                 logger.info(`postPackage:delete upload file ${file.path}`)
    //                 if (fs.existsSync(file.path)) fs.unlinkSync(file.path)
    //             }
    //         }
    //         throw e
    //     }
    // }

    // @bindThis
    // async updateNodeInfo(ctx: KoaContext) {
    //     const data = ctx.request.body
    //     delete data.newInfo['netType']
    //     await this.__nodeDB.dbUpdate({ ip: data.ip, netType: configHelper.netType }, { $set: data.newInfo })
    //     ctx.body = wrapResult(HTTP_STATUS_CODE.OK, '', { status: 1, msg: 'update nodeInfo success' })
    // }

    // @bindThis
    // async queryNodeInfo(ctx: KoaContext) {
    //     const query = Object.assign({}, ctx.request.query)
    //     const offset = Number.isInteger(parseInt(query.offset)) ? parseInt(query.offset) : 0
    //     const limit = Number.isInteger(parseInt(query.limit)) ? parseInt(query.limit) : 10
    //     delete query['offset']
    //     delete query['limit']
    //     query.netType = configHelper.netType
    //     const infos = await this.__nodeDB.getDataByOffsetAndLimit(query, { _id: 0 }, {}, offset, limit)
    //     const count = await this.__nodeDB.getCounts(query)
    //     ctx.body = wrapResult(HTTP_STATUS_CODE.OK, '', { status: 1, msg: 'query nodeInfo success', data: { infos, count } })
    // }

    // @bindThis
    // async deleteNodeInfo(ctx: KoaContext) {
    //     const filters = Object.assign({}, ctx.request.body)
    //     filters.netType = configHelper.netType
    //     await this.__nodeDB.dbDelete(filters)
    //     ctx.body = wrapResult(HTTP_STATUS_CODE.OK, '', { status: 1, msg: 'delete nodeInfo success' })
    // }

    // @bindThis
    // async uploadNodeInfo(ctx: KoaContext) {
    //     if (!ctx.request.files) throw 'the uploaded file is empty'
    //     try {
    //         for (const filename in ctx.request.files) {
    //             const file = ctx.request.files[filename]
    //             const content = fs.readFileSync(file.path, 'utf-8')
    //             const failInfos: any[] = []
    //             let data = []
    //             try {
    //                 data = JSON.parse(content)
    //             } catch {
    //                 throw 'the file content does not conform to json format'
    //             }
    //             await this.__checkRule.nodeInsert(data)
    //             data.forEach((element: any) => {
    //                 element.netType = configHelper.netType
    //             })
    //             try {
    //                 await this.__nodeDB.dbInsert(data, { ordered: false })
    //             } catch (e) {
    //                 if (e.code !== 11000) throw e
    //                 else {
    //                     if (e.writeErrors && e.writeErrors.length) {
    //                         e.writeErrors.forEach((we: any) => {
    //                             failInfos.push(we.err.op.ip || we.err.errmsg)
    //                         })
    //                     }
    //                 }
    //             }
    //             if (failInfos.length) throw `fail infos:${failInfos.join(',')}`
    //             for (const filename in ctx.request.files) {
    //                 const file = ctx.request.files[filename]
    //                 logger.info(`uploadNodeInfo:delete upload file ${file.path}`)
    //                 if (fs.existsSync(file.path)) fs.unlinkSync(file.path)
    //             }
    //             ctx.body = wrapResult(HTTP_STATUS_CODE.OK, '', { status: 1, msg: 'upload nodeInfo success' })
    //             break //弱水三千,我只取一瓢
    //         }
    //     } catch (e) {
    //         if (ctx.request.files) {
    //             for (const filename in ctx.request.files) {
    //                 const file = ctx.request.files[filename]
    //                 logger.info(`uploadNodeInfo:delete upload file ${file.path}`)
    //                 if (fs.existsSync(file.path)) fs.unlinkSync(file.path)
    //             }
    //         }
    //         throw e
    //     }
    // }
}
