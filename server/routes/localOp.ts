import { VERSION_USE } from '../common'
import { wrapResult } from '../helpers/wrapResult'
import { Injectable, bindThis } from '@bfchain/util'
import * as path from 'path'
import * as fs from 'fs'
import { baseUtil } from '../helpers/utils'
import { v1 as uuidv1 } from 'uuid'
import { logger } from '../logger'
import { configHelper } from '../helpers/config/configHelper'
import { VersionDB } from '../db/versionDB'
import { NodeDB } from '../db/nodeDB'
import { GensisBlockInfoDB } from '../db/gensisBlockInfoDB'
import { CheckRule } from '../middleware/checkArgs/CheckModel'
import { coreHelper, licenseHelper } from '../helpers/coreFactory'
import { RESPONSE_CODE } from '../common'
import { CustomError } from '../helpers/moduleError/customError'

@Injectable()
export class LocalOp {
    constructor(private __versionDB: VersionDB, private __nodeDB: NodeDB, private __gensisBlockInfoDB: GensisBlockInfoDB, private __checkRule: CheckRule) {}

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
        } catch (e) {
            throw `genesisBlock not a json`
        }
        try {
            licenseJson = JSON.parse(licenseString)
        } catch (e) {
            throw `license not a json`
        }
        if (genesisBlockJson.magic) {
            const count = await this.__gensisBlockInfoDB.getCounts({ 'gensisBlock.magic': genesisBlockJson.magic })
            if (count > 0) throw new CustomError(RESPONSE_CODE.CHAIN_ALREADY_EXIST)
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
        const { offset, limit } = query
        delete query['offset']
        delete query['limit']
        // const infos = await this.__gensisBlockInfoDB.getDataByOffsetAndLimit(query, { 'gensisBlock.magic': 1, createdAt: 1, _id: 0 }, {}, offset, limit)
        const infos = await this.__gensisBlockInfoDB.getChainList(query, { createdAt: -1 }, offset, limit)
        const count = await this.__gensisBlockInfoDB.getCounts(query)
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, '', { data: { count, infos } })
    }

    /**
     * 查看链
     */
    @bindThis
    async getChain(ctx: KoaContext) {
        const query = ctx.request.query
        const info = await this.__gensisBlockInfoDB.getOneData({ 'gensisBlock.magic': query.magic }, {}, { _id: 0 })
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, '', { data: info })
    }

    /**
     * 删除链
     * @param ctx
     */
    @bindThis
    async deleteChain(ctx: KoaContext) {
        const query = ctx.request.body
        const result = await this.__gensisBlockInfoDB.dbDelete({ 'gensisBlock.magic': query.magic })
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL)
    }
    // /**
    //  * 获取版本信息
    //  */
    // @bindThis
    // async getVersion(ctx: KoaContext) {
    //     const query = ctx.request.query
    //     const _getVersion = async (): Promise<BFChainGodEyes.ResponseData> => {
    //         try {
    //             const use: number = query.use || VERSION_USE.BFCHAIN
    //             if (query.version) {
    //                 // 获取对应版本
    //                 const version = await this.__versionDB.getVersion(query.version, use)
    //                 return { status: 1, upgrade: version }
    //             } else {
    //                 // 获取最新版本
    //                 const latest = await this.__versionDB.getLatestVersion(use)
    //                 // TODO: 排序
    //                 if (latest) {
    //                     return { status: 1, upgrade: latest }
    //                 }
    //                 throw new Error('no version info in db')
    //             }
    //         } catch (e) {
    //             return { status: 0, error: e }
    //         }
    //     }

    //     const respData = await _getVersion()
    //     // const msg = `获取版本信息：${wrapMessage(respData)}`;
    //     // logger.printLog(msg);
    //     ctx.body = wrapResult(HTTP_STATUS_CODE.OK, '', respData)
    // }

    // @bindThis
    // async queryVersion(ctx: KoaContext) {
    //     const query = Object.assign({}, ctx.request.query)
    //     const offset = Number.isInteger(parseInt(query.offset)) ? parseInt(query.offset) : 0
    //     const limit = Number.isInteger(parseInt(query.limit)) ? parseInt(query.limit) : 10
    //     delete query['offset']
    //     delete query['limit']
    //     const infos = await this.__versionDB.getDataByOffsetAndLimit(query, { _id: 0 }, {}, offset, limit)
    //     const count = await this.__versionDB.getCounts(query)
    //     ctx.body = wrapResult(HTTP_STATUS_CODE.OK, '', { data: { count, infos }, status: 1, msg: 'query version success' })
    // }

    // @bindThis
    // async updateVersion(ctx: KoaContext) {
    //     const body = Object.assign({}, ctx.request.body)
    //     const updateData = { i18n: { description: { 'zh-Hans': body.description }, content: { 'zh-Hans': body.content } } }
    //     await this.__versionDB.dbUpdate({ id: body.id }, { $set: updateData })
    //     ctx.body = wrapResult(HTTP_STATUS_CODE.OK, '', { status: 1, msg: 'update version success' })
    // }

    // @bindThis
    // async deleteVersion(ctx: KoaContext) {
    //     const body = Object.assign({}, ctx.request.body)
    //     const res = await this.__versionDB.findOneAndDelete({ id: body.id })
    //     const useDir = res.use === 1 ? 'bfchain' : 'upgrade'
    //     const fileDir = path.join(process.cwd(), 'packages', res.os, useDir, res.version)
    //     baseUtil.deleteDir(fileDir)
    //     ctx.body = wrapResult(HTTP_STATUS_CODE.OK, '', { status: 1, msg: 'delete version success' })
    // }

    // /**
    //  * 下载更新包
    //  */
    // @bindThis
    // async getPackage(ctx: KoaContext) {
    //     const data: { use: VERSION_USE; version: string; fileName: string; os: string } = ctx.request.query

    //     const _getPackage = async () => {
    //         const use = Number(data.use) || VERSION_USE.BFCHAIN

    //         // 获取对应版本
    //         const version = await this.__versionDB.getVersion(data.version, use)
    //         if (!version) {
    //             throw `not have this version`
    //         }
    //         const filePath = path.join(
    //             process.cwd(),
    //             '/packages/' + data.os + '/' + String.prototype.toLocaleLowerCase.call(VERSION_USE[use]) + '/' + version.version + '/' + data.fileName
    //         )
    //         if (!fs.existsSync(filePath)) {
    //             logger.error(`err requst filePath:${filePath}`)
    //             throw `files not exist`
    //         }
    //         return path.resolve(filePath)
    //     }

    //     const respData = await _getPackage()
    //     //send file
    //     ctx.type = 'application/x-zip-compressed'
    //     const startPos = baseUtil.getHttpRangeStart(ctx.headers.range)
    //     ctx.body = fs.createReadStream(respData, { start: startPos })
    // }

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

    // /**
    //  * 新增节点信息
    //  */
    // @bindThis
    // async insertNodeInfo(ctx: KoaContext) {
    //     ctx.request.body.data.forEach((element: any) => {
    //         element.netType = configHelper.netType
    //     })
    //     await this.__nodeDB.dbInsert(ctx.request.body.data, { ordered: false })
    //     ctx.body = wrapResult(HTTP_STATUS_CODE.OK, '', { status: 1, msg: 'insert nodeInfo success' })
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
