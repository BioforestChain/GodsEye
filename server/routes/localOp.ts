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
import { OperationalHelper } from '../helpers/operationalHelper'
import { SetApiTag } from '../helpers/apiTagHelper'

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
        private __chainDataAnalysisResultDB: ChainDataAnalysisResultDB,
        private __operationalHelper: OperationalHelper
    ) {}

    /**
     * 添加链
     * @param ctx
     */
    @SetApiTag('ADD_CHAIN')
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
        if (genesisBlockJson.signature) {
            // const gensisBlockInfo = await this.__gensisBlockInfoDB.getOneData(
            //     { 'gensisBlock.magic': genesisBlockJson.magic },
            //     {},
            //     { _id: 0, 'gensisBlock.magic': 1 }
            // )
            const isExist = await this.__gensisBlockInfoDB.isChainExist(genesisBlockJson.signature)
            if (isExist) throw new CustomError(RESPONSE_CODE.CHAIN_ALREADY_EXIST)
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

        const uid = ctx.userInfo!.uid
        const doc = new this.__gensisBlockInfoDB.model({ gensisBlock: genesisBlockJson, license: licenseJson, creator: uid })
        await doc.save()
        const configDoc = new this.__nodeManageConfigDB.model({
            gensisBlockSignature: genesisBlockJson.signature,
            name: 'default',
            config: NODE_MANAGE_DEFAULT_CONFIG,
        })
        await configDoc.save()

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
    @SetApiTag('GET_CHAIN_LIST')
    async getChainList(ctx: KoaContext) {
        const query = ctx.request.query
        const { role, bindingGensisBlockSignatures } = ctx.userInfo!
        //除了超管,其他人只能看到自己绑定的链
        if (role !== ROLE.SUPER_ADMIN) {
            query['gensisBlock.signature'] = { $in: bindingGensisBlockSignatures }
        }
        const offset = Number.isInteger(parseInt(query.offset)) ? parseInt(query.offset) : 0
        const limit = Number.isInteger(parseInt(query.limit)) ? parseInt(query.limit) : 10
        delete query['offset']
        delete query['limit']
        const infos = await this.__gensisBlockInfoDB.getChainList(query, { createdAt: -1 }, offset, limit)
        for (let info of infos) {
            const users = await this.__userDB.model
                .find({ bindingGensisBlockSignatures: info.gensisBlockSignature, role: ROLE.ADMIN }, { _id: 0, email: 1, name: 1 })
                .lean()
            info.manager = users
        }
        const count = await this.__gensisBlockInfoDB.getCounts(query)
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, { count, infos })
    }

    // /**
    //  * 查看链
    //  */
    // @SetApiTag('GET_CHAIN')
    // async getChain(ctx: KoaContext) {
    //     const query = ctx.request.query
    //     const info = await this.__gensisBlockInfoDB.getOneData({ 'gensisBlock.magic': query.magic }, {}, { _id: 0 })
    //     ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, info)
    // }

    /**
     * 删除链
     * @param ctx
     */
    @SetApiTag('DELETE_CHAIN')
    async deleteChain(ctx: KoaContext) {
        const query = ctx.request.body
        await this.__nodeManageConfigDB.dbDelete({ gensisBlockSignature: query.gensisBlockSignature })
        const result = await this.__gensisBlockInfoDB.dbDelete({ 'gensisBlock.signature': query.gensisBlockSignature })
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL)
    }

    /**
     * 获取链的自定义配置
     * @param ctx
     */
    @SetApiTag('GET_CHAIN_CUSTOM_CONFIG')
    async getChainCustomConfig(ctx: KoaContext) {
        const { gensisBlockSignature, name } = ctx.request.query
        if (!this.__operationalHelper.isCanOperateChain(ctx.userInfo!, gensisBlockSignature)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION)
        const result = await this.__nodeManageConfigDB.model.findOne({ gensisBlockSignature, name }, { _id: 0, gensisBlockSignature: 1, name: 1, config: 1 })
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, result)
    }

    /**
     * 设置链的自定义配置
     * @param ctx
     */
    @SetApiTag('SET_CHAIN_CUSTOM_CONFIG')
    async setChainCustomConfig(ctx: KoaContext) {
        const { gensisBlockSignature, name, config } = ctx.request.body
        if (!this.__operationalHelper.isCanOperateChain(ctx.userInfo!, gensisBlockSignature)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION)
        const result = await this.__nodeManageConfigDB.model.findOne({ gensisBlockSignature, name }, { _id: 0, config: 1 })
        if (!result) throw new BadRequestError(ctx, RESPONSE_CODE.CHAIN_CUSTOM_CONFIG_NOT_EXIST)
        this.__baseUtil.mergeO2ToO1(result.config, config)
        await this.__nodeManageConfigDB.model.updateOne({ gensisBlockSignature, name }, { $set: { config: result.config } })
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL)
    }

    /**
     * 绑定链
     * @param ctx
     */
    @SetApiTag('BIND_CHAIN')
    async bindChainBatch(ctx: KoaContext) {
        const { email, gensisBlockSignatures } = ctx.request.body
        const { role } = ctx.userInfo!
        // const func = async (email: string, gensisBlockSignature: string) => {
        const targetUser = await this.__userDB.model.findOne({ email }, { _id: 0, role: 1 })
        if (!targetUser) throw new BadRequestError(ctx, RESPONSE_CODE.USER_NOT_EXIST)
        const targetRole = targetUser.role
        try {
            if (role === ROLE.SUPER_ADMIN) {
                if (targetRole !== ROLE.ADMIN) throw 'should be admin'
            } else {
                throw `your role wrong`
            }
        } catch (e) {
            throw new BadRequestError(ctx, RESPONSE_CODE.PERMISSION_DENIED, e)
        }
        for (let gensisBlockSignature of gensisBlockSignatures) {
            const chain = await this.__gensisBlockInfoDB.isChainExist(gensisBlockSignature)
            if (!chain) throw new BadRequestError(ctx, RESPONSE_CODE.CHAIN_NOT_EXIST, gensisBlockSignature)
        }
        await this.__userDB.model.updateOne({ email }, { $set: { bindingGensisBlockSignatures: gensisBlockSignatures } })
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL)
    }

    // /**
    //  * 解绑链
    //  * @param ctx
    //  */
    // @SetApiTag('UNBIND_CHAIN')
    // async unbindChainBatch(ctx: KoaContext) {
    //     const { unbindDatas } = ctx.request.body
    //     const { role } = ctx.userInfo!
    //     const func = async (email: string, magic: string) => {
    //         const targetUser = await this.__userDB.model.findOne({ email }, { _id: 0, role: 1 })
    //         if (!targetUser) throw new BadRequestError(ctx, RESPONSE_CODE.USER_NOT_EXIST)
    //         const targetRole = targetUser.role
    //         try {
    //             if (role === ROLE.SUPER_ADMIN) {
    //                 if (targetRole !== ROLE.ADMIN) throw 'should be admin'
    //                 // } else if (role === ROLE.ADMIN) {
    //                 //     if (targetRole !== ROLE.USER) throw 'should be user'
    //                 //     if (!this.__operationalHelper.isCanOperateChain(ctx.userInfo!,magic)) throw 'should be my bindingGensisBlockSignatures'
    //             } else {
    //                 throw `your role wrong`
    //             }
    //         } catch (e) {
    //             throw new BadRequestError(ctx, RESPONSE_CODE.PERMISSION_DENIED, e)
    //         }
    //         const chain = await this.__gensisBlockInfoDB.model.findOne({ 'gensisBlock.magic': magic }, { _id: 0 })
    //         if (!chain) throw new BadRequestError(ctx, RESPONSE_CODE.CHAIN_NOT_EXIST)
    //         await this.__userDB.model.updateOne({ email }, { $pull: { bindingGensisBlockSignatures: magic } })
    //         // if (targetRole === ROLE.ADMIN) {
    //         //     await this.__userDB.model.updateOne({ email }, { $pull: { bindingGensisBlockSignatures: magic } })
    //         // } else if (targetRole === ROLE.USER) {
    //         //     await this.__userDB.model.updateOne({ email }, { $pull: { bindingGensisBlockSignatures: magic } })
    //         // }
    //         return email
    //     }
    //     const promiseArr = []
    //     for (let email in unbindDatas) {
    //         promiseArr.push(func(email, unbindDatas[email]))
    //     }
    //     await Promise.all(promiseArr)
    //     ctx.body = wrapResult(RESPONSE_CODE.NORMAL)
    // }

    /**
     * 获取版本信息
     */
    @SetApiTag('GET_VERSION')
    async getVersion(ctx: KoaContext) {
        const { os, use, version, gensisBlockSignature } = ctx.request.query
        const versionInfo = await this.__versionDB.getVersion(version, use, os, gensisBlockSignature)
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, versionInfo)
    }

    /**
     * 获取最新版本信息
     */
    @SetApiTag('GET_LATEST_VERSION')
    async getLatestVersion(ctx: KoaContext) {
        const { os, use, gensisBlockSignature } = ctx.request.query
        const versionInfo = await this.__versionDB.getLatestVersion(use, os, gensisBlockSignature)
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, versionInfo)
    }

    /**
     * 上传安装包
     */
    @SetApiTag('UPLOAD_PACKAGE')
    async postPackage(ctx: KoaContext) {
        const { version, packageType, os, use, versionType, content, height, gensisBlockSignature } = ctx.request.body
        const useDir = use === VERSION_USE.UPGRADE ? 'upgrade' : 'bfchain'
        if (use === VERSION_USE.BFCHAIN && !gensisBlockSignature) throw new BadRequestError(ctx, RESPONSE_CODE.COMMON_REQUEST_ARGS_UNQUALIFIED, `gensisBlockSignature should be a string`)
        const versionFormatStr = this.__baseUtil.getVersion(version)
        const fileSaveRootPath = path.join(process.cwd(), `/packages/${os}/${useDir}${use === VERSION_USE.UPGRADE ? '' : '/' + gensisBlockSignature}/${versionFormatStr}/`)
        const packageSavePath = path.join(fileSaveRootPath, './package')
        const pictureSavePath = path.join(fileSaveRootPath, './picture')
        try {
            const { name } = ctx.userInfo!
            if (use === VERSION_USE.BFCHAIN && !this.__operationalHelper.isCanOperateChain(ctx.userInfo!, gensisBlockSignature))
                throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION)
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
                if (filenameSuffix !== 'zip') errorFiles.push(file.name)
                fs.renameSync(file.path, path.join(packageSavePath, file.name))
                files.push({ size: file.size, hash: file.hash!, name: file.name })
                totalSize += file.size
            }
            if (errorFiles.length) {
                throw new BadRequestError(ctx, RESPONSE_CODE.PACKAGE_FILE_ILLEGAL, `${errorFiles.join(',')} not zip file`)
            }
            const images = []
            const errorPictures = []
            if (pictures && pictures.length) {
                for (let i = 0; i < pictures.length; i++) {
                    const file = pictures[i]
                    const filenameSuffix = this.__baseUtil.getFilenameSuffix(file.name)
                    if (filenameSuffix !== 'jpg' && filenameSuffix !== 'png') errorPictures.push(file.name)
                    fs.renameSync(file.path, path.join(pictureSavePath, file.name))
                    images.push(file.name)
                }
                if (errorPictures.length) {
                    throw new BadRequestError(ctx, RESPONSE_CODE.PICTURE_FILE_ILLEGAL, `${errorPictures.join(',')} not png or jpg file`)
                }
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
                gensisBlockSignature,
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

    @SetApiTag('GET_VERSION_LIST')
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

    /**
     * 删除版本和安装包
     * @param ctx
     */
    @SetApiTag('DELETE_VERSION')
    async deleteVersion(ctx: KoaContext) {
        const { id } = ctx.request.body
        const versionInfo = await this.__versionDB.model.findOneAndDelete({ id })
        if (versionInfo) {
            const { use, os, gensisBlockSignature, version } = versionInfo
            if (gensisBlockSignature && !this.__operationalHelper.isCanOperateChain(ctx.userInfo!, gensisBlockSignature)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION)
            const versionFormatStr = this.__baseUtil.getVersion(version)
            const useDir = use === VERSION_USE.UPGRADE ? 'upgrade' : 'bfchain'
            const fileSaveRootPath = path.join(process.cwd(), `/packages/${os}/${useDir}${use === VERSION_USE.UPGRADE ? '' : '/' + gensisBlockSignature}/${versionFormatStr}/`)
            this.__baseUtil.deleteDir(fileSaveRootPath)
        }
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL)
    }

    /**
     * 下载更新包
     */
    @SetApiTag('GET_PACKAGE')
    async getPackage(ctx: KoaContext) {
        const { use, version, filename, os, gensisBlockSignature } = ctx.request.query

        // 获取对应版本
        const versionInfo = await this.__versionDB.getVersion(version, use, os, gensisBlockSignature)
        if (!versionInfo) throw new BadRequestError(ctx, RESPONSE_CODE.VERSION_NOT_EXIST)
        const useDir = use === VERSION_USE.UPGRADE ? 'upgrade' : 'bfchain'
        const versionFormatStr = this.__baseUtil.getVersion(version)
        const filePath = path.join(
            process.cwd(),
            `/packages/${os}/${useDir}${use === VERSION_USE.UPGRADE ? '' : '/' + gensisBlockSignature}/${versionFormatStr}/package/${filename}`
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
    @SetApiTag('GET_VERSION_IMAGE')
    async getVersionImage(ctx: KoaContext) {
        const { use, version, filename, os, gensisBlockSignature } = ctx.request.query

        // 获取对应版本
        const versionInfo = await this.__versionDB.getVersion(version, use, os, gensisBlockSignature)
        if (!versionInfo) throw new BadRequestError(ctx, RESPONSE_CODE.VERSION_NOT_EXIST)
        const useDir = use === VERSION_USE.UPGRADE ? 'upgrade' : 'bfchain'
        const versionFormatStr = this.__baseUtil.getVersion(version)
        const filePath = path.join(
            process.cwd(),
            `/packages/${os}/${useDir}${use === VERSION_USE.UPGRADE ? '' : '/' + gensisBlockSignature}/${versionFormatStr}/picture/${filename}`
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
    @SetApiTag('GET_LATEST_CHAIN_DATA_INFO')
    async getLatestChainDataInfo(ctx: KoaContext) {
        const { gensisBlockSignature } = ctx.request.query
        if (!this.__operationalHelper.isCanOperateChain(ctx.userInfo!, gensisBlockSignature)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION)
        this.__baseUtil.forceMkdir(configHelper.chainDataPath)
        const dataZipPath = path.join(configHelper.chainDataPath, `${gensisBlockSignature}.zip`)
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
    @SetApiTag('IMPORT_CHAIN_DATA')
    async importChainData(ctx: KoaContext) {
        const { gensisBlockSignature } = ctx.request.body
        if (!this.__operationalHelper.isCanOperateChain(ctx.userInfo!, gensisBlockSignature)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION)
        let importStatusCache: Map<string, boolean> = new Map()
        const cacheName = CacheHelper.NAMES.IMPORT_CHAIN_DATA_STATUS
        if (this.__cacheHelper.getData(cacheName)) importStatusCache = this.__cacheHelper.getData(cacheName)
        if (importStatusCache && importStatusCache.get(gensisBlockSignature)) throw new CustomError(RESPONSE_CODE.ALREADY_IN_IMPORT)
        importStatusCache.set(gensisBlockSignature, true)
        this.__cacheHelper.setCache(cacheName, importStatusCache)
        try {
            const dataZipPath = path.join(configHelper.chainDataPath, `${gensisBlockSignature}.zip`)
            if (!fs.existsSync(dataZipPath)) {
                throw new BadRequestError(ctx, RESPONSE_CODE.FILE_NOT_EXIST)
            }
            const unzipPath = path.join(configHelper.chainDataPath, gensisBlockSignature)
            if (fs.existsSync(unzipPath)) this.__baseUtil.deleteDir(unzipPath)
            //先返回成功吧
            ctx.body = wrapResult(RESPONSE_CODE.NORMAL)
            await this.__baseUtil.unzip(dataZipPath, unzipPath)
            await this.__mongoTools.mongoRestore(gensisBlockSignature, unzipPath)
            logger.info(`import finish,delete file begin`)
            fs.unlink(dataZipPath, err => {
                if (err) {
                    return logger.error(`unlink ${dataZipPath} err,`, err)
                }
                this.__baseUtil.deleteDir(unzipPath)
                logger.info(`import finish,delete file finish`)
            })
            const cacheData: Map<string, boolean> = this.__cacheHelper.getData(cacheName)
            cacheData.delete(gensisBlockSignature)
            await this.__chainDataAnalysisResultDB.model.deleteMany({})
        } catch (e) {
            const cacheData: Map<string, boolean> = this.__cacheHelper.getData(cacheName)
            cacheData.delete(gensisBlockSignature)
            throw e
        }
    }

    /**
     * 获取当前导入数据进行状态
     */
    @SetApiTag('GET_IMPORT_CHAIN_DATA_STATUS')
    async getImportStatus(ctx: KoaContext) {
        const { gensisBlockSignature } = ctx.request.query
        if (!this.__operationalHelper.isCanOperateChain(ctx.userInfo!, gensisBlockSignature)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION)
        const cacheName = CacheHelper.NAMES.IMPORT_CHAIN_DATA_STATUS
        let status = IMPORT_STATUS.NO_IMPORTED_AND_CAN_NOT
        if (this.__cacheHelper.getData(cacheName)) {
            const importStatusCache = this.__cacheHelper.getData(cacheName)
            if (importStatusCache && importStatusCache.get(gensisBlockSignature)) {
                status = IMPORT_STATUS.IN_THE_IMPORT
            } else {
                const height = await this.__chainDataQueryApi.getChainHeight(gensisBlockSignature)
                const dataZipPath = path.join(configHelper.chainDataPath, `${gensisBlockSignature}.zip`)
                const fileExist = fs.existsSync(dataZipPath)
                if (height && fileExist) status = IMPORT_STATUS.IMPORTED_AND_CAN_UPDATE
                else if (height && !fileExist) status = IMPORT_STATUS.IMPORTED_AND_NO_UPDATE
                else if (!height && fileExist) status = IMPORT_STATUS.NO_IMPORTED_AND_CAN
            }
        }
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, status)
    }

    @SetApiTag('ANALYZE_ASSETS')
    async analyzeAssets(ctx: KoaContext) {
        const { gensisBlockSignature, address, startHeight, endHeight, offset, limit } = ctx.request.query
        if (!this.__operationalHelper.isCanOperateChain(ctx.userInfo!, gensisBlockSignature)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION)
        const result = await this.__chainDataQueryApi.analyzeChainData(
            [gensisBlockSignature, address, startHeight, endHeight],
            ANALYZE_CHAIN_DATA_FUNCTION_NAME.ANALYZE_ASSETS,
            offset,
            limit
        )
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, result)
    }

    @SetApiTag('ANALYZE_AWARD_DETAIL')
    async analyzeAwardDetail(ctx: KoaContext) {
        const { gensisBlockSignature, address, startHeight, endHeight, offset, limit } = ctx.request.query
        if (!this.__operationalHelper.isCanOperateChain(ctx.userInfo!, gensisBlockSignature)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION)
        const result = await this.__chainDataQueryApi.analyzeChainData(
            [gensisBlockSignature, address, startHeight, endHeight],
            ANALYZE_CHAIN_DATA_FUNCTION_NAME.ANALYZE_AWARD_DETAIL,
            offset,
            limit
        )
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, result)
    }

    @SetApiTag('ANALYZE_DROP_BLOCK')
    async analyzeDropBlock(ctx: KoaContext) {
        const { gensisBlockSignature, startHeight, endHeight, offset, limit } = ctx.request.query
        if (!this.__operationalHelper.isCanOperateChain(ctx.userInfo!, gensisBlockSignature)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION)
        const result = await this.__chainDataQueryApi.analyzeChainData(
            [gensisBlockSignature, startHeight, endHeight],
            ANALYZE_CHAIN_DATA_FUNCTION_NAME.ANALYZE_DROP_BLOCK,
            offset,
            limit
        )
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, result)
    }

    @SetApiTag('ANALYZE_QUERY_TRANSACTION')
    async analyzeQueryTransaction(ctx: KoaContext) {
        const { gensisBlockSignature, startHeight, endHeight, signature, senderId, recipientId, type, offset, limit } = ctx.request.query
        if (!this.__operationalHelper.isCanOperateChain(ctx.userInfo!, gensisBlockSignature)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION)
        const result = await this.__chainDataQueryApi.analyzeChainData(
            [gensisBlockSignature, startHeight, endHeight, signature, senderId, recipientId, type],
            ANALYZE_CHAIN_DATA_FUNCTION_NAME.ANALYZE_QUERY_TRANSACTION,
            offset,
            limit
        )
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, result)
    }

    @SetApiTag('ANALYZE_AWARD')
    async analyzeAward(ctx: KoaContext) {
        const { gensisBlockSignature, startRound, endRound, offset, limit } = ctx.request.query
        if (!this.__operationalHelper.isCanOperateChain(ctx.userInfo!, gensisBlockSignature)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION)
        const result = await this.__chainDataQueryApi.analyzeChainData(
            [gensisBlockSignature, startRound, endRound],
            ANALYZE_CHAIN_DATA_FUNCTION_NAME.ANALYZE_AWARD,
            offset,
            limit
        )
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, result)
    }

    @SetApiTag('ANALYZE_GET_CHAIN_HEIGHT')
    async getChainHeight(ctx: KoaContext) {
        const { gensisBlockSignature } = ctx.request.query
        if (!this.__operationalHelper.isCanOperateChain(ctx.userInfo!, gensisBlockSignature)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION)
        const result = await this.__chainDataQueryApi.getChainHeight(gensisBlockSignature)
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, result)
    }

    @SetApiTag('ANALYZE_SOURCE_TRANSACTION')
    async queryTransactionBySignature(ctx: KoaContext) {
        const { gensisBlockSignature, signature } = ctx.request.query
        if (!this.__operationalHelper.isCanOperateChain(ctx.userInfo!, gensisBlockSignature)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION)
        const result = await this.__chainDataQueryApi.queryTransactionBySignature(gensisBlockSignature, signature)
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, result)
    }

    @SetApiTag('EXPORT_ANALYZE_DATA_RESULT')
    async exportChainDataAnalysisResult(ctx: KoaContext) {
        const { id } = ctx.request.query
        const chainDataAnalysisResultInfo = await this.__chainDataAnalysisResultDB.model.findById(id)
        if (!chainDataAnalysisResultInfo) throw new CustomError(RESPONSE_CODE.DATA_NOT_EXIST_OR_LOSE_EFFICACY)
        const gensisBlockSignature = chainDataAnalysisResultInfo.queryString.split('_')[0]
        if (!this.__operationalHelper.isCanOperateChain(ctx.userInfo!, gensisBlockSignature)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION)
        ctx.type = 'application/json'
        ctx.set('Content-Disposition', `attachment;filename=${chainDataAnalysisResultInfo.queryString}.json`)
        ctx.body = JSON.stringify(chainDataAnalysisResultInfo.results, null, 4)
    }
}
