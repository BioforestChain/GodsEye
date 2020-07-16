import { CHAIN_API_PATH, SYSTEMVERIFYTYPE } from '../common'
import { wrapResult } from '../helpers/wrapResult'
import { Injectable, bindThis } from '@bfchain/util'
import { LogOpHelper } from '../helpers/logOpHelper'
import { configHelper } from '../helpers/config/configHelper'
import { cryptoUtil, baseUtil } from '../helpers/utils'
import * as crypto from 'crypto'
import * as fs from 'fs'
import { WsManager } from '../helpers/remote/wsManager'
import { coreHelper } from '../helpers/coreFactory'
import cloneDeep from 'lodash.clonedeep'
import { logger } from '../logger'
import { CheckRule } from '../middleware/checkArgs/CheckModel'

const baseConfig = configHelper.baseConfig
const systemKey = crypto
    .createHash('sha256')
    .update(baseConfig.systemKey, 'utf8')
    .digest('hex')

@Injectable()
export class RemoteOp {
    constructor(private __logOpHelper: LogOpHelper, private __wsMgr: WsManager, private __checkRule: CheckRule) {}

    // /**
    //  * 身份绑定
    //  */
    // @bindThis
    // async bindingAccount(ctx: KoaContext) {
    //     const promises = []
    //     const delegateConf = configHelper.delegateConf
    //     for (const ip in delegateConf) {
    //         const _bindingAccount = async (): Promise<BFChainGodEyes.ApiReturnType[]> => {
    //             try {
    //                 const socket = await this.__wsMgr.getSocket(ip)
    //                 let results: BFChainGodEyes.ApiReturnType[] = []
    //                 let apiPathSetSytemDelegate = CHAIN_API_PATH.SET_SYSTEM_DELEGATE_MULTI
    //                 if (!baseConfig.allowMultiDelegate) {
    //                     apiPathSetSytemDelegate = CHAIN_API_PATH.BINDING_ACCOUNT
    //                 }
    //                 for (const delegateSecret of delegateConf[ip]) {
    //                     const cryptoSecret = cryptoUtil.aes256Encrypt(delegateSecret, baseConfig.systemKey, 1)
    //                     const data = { cryptoSecret, systemKey: systemKey }
    //                     results.push(await this.__wsMgr.socketEmit(socket, apiPathSetSytemDelegate, data, ip))
    //                 }
    //                 return results
    //             } catch (e) {
    //                 return [{ success: false, ip: ip, error: e }]
    //             }
    //         }
    //         promises.push(_bindingAccount())
    //     }
    //     const result = await Promise.all(promises)
    //     const returnArr = baseUtil.flatten<BFChainGodEyes.ApiReturnType>(result)
    //     const { respData } = baseUtil.calcResult(returnArr, '身份绑定')
    //     this.__logOpHelper.logOp(ctx, '绑定身份', respData)
    //     ctx.body = wrapResult(HTTP_STATUS_CODE.OK, '', respData)
    // }

    // /**
    //  * 查询节点配置
    //  */
    // @bindThis
    // async getSystemConfig(ctx: KoaContext) {
    //     const data = { verifyType: SYSTEMVERIFYTYPE.SYSTEM_OWNER, verifyKey: systemKey }
    //     const promises = []
    //     for (const ip in configHelper.delegateConf) {
    //         const _getSystemConfig = async (): Promise<BFChainGodEyes.ApiReturnType> => {
    //             try {
    //                 const socket = await this.__wsMgr.getSocket(ip)
    //                 return await this.__wsMgr.socketEmit(socket, CHAIN_API_PATH.GET_SYSTEM_CONFIG, data, ip)
    //             } catch (e) {
    //                 return { success: false, ip: ip, error: e }
    //             }
    //         }
    //         promises.push(_getSystemConfig())
    //     }
    //     const returnArr = await Promise.all(promises)
    //     const { respData } = baseUtil.calcResult(returnArr, '查询节点管理配置')
    //     ctx.body = wrapResult(HTTP_STATUS_CODE.OK, '', respData)
    // }

    // /**
    //  * 设置节点配置
    //  */
    // @bindThis
    // async setSystemConfig(ctx: KoaContext) {
    //     const body: BFChainGodEyes.BasicSetSystemConfigParam = ctx.request.body
    //     let msg = `配置节点信息`
    //     for (const param in body) {
    //         msg += `\n ${param}: ${(body as any)[param]}`
    //     }
    //     const baseData = { verifyType: SYSTEMVERIFYTYPE.SYSTEM_OWNER, verifyKey: systemKey }
    //     const promises = []
    //     if (body.isDirectBroadcast === true) {
    //         if (!baseConfig.broadcast.manual) {
    //             await this.generateBroadcastList()
    //         }
    //     }
    //     const broadcastConfig = configHelper.broadcastConfig
    //     for (const ip in configHelper.delegateConf) {
    //         const _setSystemConfig = async (): Promise<BFChainGodEyes.ApiReturnType> => {
    //             try {
    //                 const socket = await this.__wsMgr.getSocket(ip)
    //                 const _body = cloneDeep(body)
    //                 if (_body.isDirectBroadcast === true) {
    //                     _body.directBroadcast = {
    //                         block: broadcastConfig.blockEnable === true ? broadcastConfig.info[ip] : [],
    //                         tr: broadcastConfig.trEnable === true ? broadcastConfig.info[ip] : [],
    //                     }
    //                 }
    //                 const data = Object.assign(baseData, _body)
    //                 return await this.__wsMgr.socketEmit(socket, CHAIN_API_PATH.SET_SYSTEM_CONFIG, data, ip)
    //             } catch (e) {
    //                 return { success: false, ip: ip, error: e }
    //             }
    //         }
    //         promises.push(_setSystemConfig())
    //     }
    //     const returnArr = await Promise.all(promises)
    //     const { respData } = baseUtil.calcResult(returnArr, '修改节点管理配置')
    //     this.__logOpHelper.logOp(ctx, msg, respData)
    //     ctx.body = wrapResult(HTTP_STATUS_CODE.OK, '', respData)
    // }

    // /**
    //  * 生成所有节点的广播列表
    //  *
    //  */
    // private async generateBroadcastList() {
    //     const delegateConf = configHelper.delegateConf
    //     const ips = Object.keys(delegateConf)
    //     const broadcastCfg = baseConfig.broadcast
    //     const protectNum = broadcastCfg.protectNum
    //     const groupNum = broadcastCfg.groupNum
    //     if (ips.length < protectNum + groupNum) {
    //         throw new Error(`节点数量(${ips.length})少于保护节点数+广播分组数(${protectNum + groupNum})，请修改配置`)
    //     }
    //     //受保护的节点
    //     const protectNodes: string[] = ips.splice(0, protectNum)
    //     //广播组
    //     const groupParentNodes: string[] = ips.splice(0, groupNum)
    //     const childGroups: string[][] = []
    //     const groupLength = Math.ceil(ips.length / groupNum)
    //     for (let i = 0; i < groupNum; i++) {
    //         childGroups.push(ips.splice(0, groupLength))
    //     }

    //     let lists: { [ip: string]: string[] } = {}
    //     //受保护的节点，广播列表为（所有组播父节点）
    //     for (const ip of protectNodes) {
    //         lists[ip] = groupParentNodes
    //     }
    //     //组播父节点，广播列表为（所有受保护的节点 + 其他组播父节点 + 自己组的子节点）
    //     groupParentNodes.forEach((ip, idx) => {
    //         lists[ip] = protectNodes
    //             .concat(
    //                 groupParentNodes.filter(nodeIp => {
    //                     return ip !== nodeIp
    //                 })
    //             )
    //             .concat(childGroups[idx])
    //     })
    //     //组播子节点，广播列表为（所有组播父节点）
    //     for (const groupChildNodes of childGroups) {
    //         for (const childIp of groupChildNodes) {
    //             lists[childIp] = groupParentNodes
    //         }
    //     }
    //     //替换list里的ip为secret
    //     for (const ip in lists) {
    //         let list = lists[ip]
    //         const newList: string[] = []
    //         for (const listIp of list) {
    //             const secret = delegateConf[listIp][0]
    //             const address = await coreHelper.bfchainCore.accountBaseHelper.getAddressFromSecret(secret)
    //             newList.push(address)
    //         }
    //         lists[ip] = newList
    //     }
    //     const results: BFChainGodEyes.BroadcastInfo = { blockEnable: broadcastCfg.blockEnable, trEnable: broadcastCfg.trEnable, info: lists }
    //     configHelper.rewriteBroadcastList(JSON.stringify(results, null, 4))
    // }

    // /**
    //  * 设置矿机密码
    //  *
    //  * @param systemKey 旧密码
    //  * @param systemKeyNew 新密码
    //  */
    // @bindThis
    // async setSystemKey(ctx: KoaContext) {
    //     const body = ctx.request.body
    //     const systemKeyOld: string = body.systemKey
    //     const systemKeyNew: string = body.systemKeyNew
    //     if (systemKeyOld !== baseConfig.systemKey) {
    //         throw new Error(`旧密码错误`)
    //     }
    //     if (systemKeyOld === systemKeyNew) {
    //         throw new Error(`新旧密码一致，无法设置密码`)
    //     }

    //     const data = { systemKeyOld: systemKey, systemKeyNew: systemKeyNew }
    //     const promises = []
    //     for (const ip in configHelper.delegateConf) {
    //         const _sendSystemKey = async (): Promise<BFChainGodEyes.ApiReturnType> => {
    //             try {
    //                 const socket = await this.__wsMgr.getSocket(ip)
    //                 return await this.__wsMgr.socketEmit(socket, CHAIN_API_PATH.SET_SYSTEM_KEY, data, ip)
    //             } catch (e) {
    //                 return { success: false, ip: ip, error: e }
    //             }
    //         }
    //         promises.push(_sendSystemKey())
    //     }
    //     const returnArr = await Promise.all(promises)
    //     const { success, respData } = baseUtil.calcResult(returnArr, '设置密码')

    //     // TODO 这里需要考虑是否全部正确才去修改配置文件
    //     if (promises.length === success) {
    //         baseConfig.systemKey = systemKeyNew
    //         fs.writeFileSync(configHelper.baseConfigPath, JSON.stringify(baseConfig, null, 4))
    //     }
    //     this.__logOpHelper.logOp(ctx, '设置节点密码', respData)
    //     ctx.body = wrapResult(HTTP_STATUS_CODE.OK, '', respData)
    // }

    // /**
    //  * 设置节点管理员
    //  */
    // @bindThis
    // async setNodeAdmin(ctx: KoaContext) {
    //     const { data } = ctx.request.body
    //     const promiseArr = []
    //     for (const { addresses, ip } of data) {
    //         const _setNodeAdmin = async (): Promise<BFChainGodEyes.ApiReturnType> => {
    //             try {
    //                 const socket = await this.__wsMgr.getSocket(ip)
    //                 const data = { systemKey, systemAdminAddresses: addresses }
    //                 return await this.__wsMgr.socketEmit(socket, CHAIN_API_PATH.RESET_SYSTEM_ADMIN, data, ip)
    //             } catch (e) {
    //                 return { success: false, ip: ip, error: e }
    //             }
    //         }
    //         promiseArr.push(_setNodeAdmin())
    //     }
    //     const resultArr = await Promise.all(promiseArr)
    //     const { respData } = baseUtil.calcResult(resultArr, '设置管理员')
    //     this.__logOpHelper.logOp(ctx, '设置节点管理员', respData)
    //     ctx.body = wrapResult(HTTP_STATUS_CODE.OK, '', respData)
    // }

    // /**
    //  * 获取节点管理员
    //  */
    // @bindThis
    // async getNodeAdmin(ctx: KoaContext) {
    //     const { ips } = ctx.request.body
    //     const promiseArr = []
    //     const data = { systemKey }
    //     for (const ip of ips) {
    //         const _getNodeAdmin = async (): Promise<BFChainGodEyes.ApiReturnType> => {
    //             try {
    //                 const socket = await this.__wsMgr.getSocket(ip)
    //                 return await this.__wsMgr.socketEmit(socket, CHAIN_API_PATH.GET_SYSTEM_ADMIN, data, ip)
    //             } catch (e) {
    //                 return { success: false, ip: ip, error: e }
    //             }
    //         }
    //         promiseArr.push(_getNodeAdmin())
    //     }
    //     const returnArr = await Promise.all(promiseArr)
    //     const { respData } = baseUtil.calcResult(returnArr, '获取管理员')
    //     this.__logOpHelper.logOp(ctx, '获取节点管理员', respData)
    //     ctx.body = wrapResult(HTTP_STATUS_CODE.OK, '', respData)
    // }

    // @bindThis
    // async uploadNodeAdmin(ctx: KoaContext) {
    //     if (!ctx.request.files) throw 'the uploaded file is empty'
    //     try {
    //         for (const filename in ctx.request.files) {
    //             const file = ctx.request.files[filename]
    //             const content = fs.readFileSync(file.path, 'utf-8')
    //             let data = []
    //             try {
    //                 data = JSON.parse(content)
    //             } catch {
    //                 throw 'the file content does not conform to json format'
    //             }
    //             await this.__checkRule.setNodeAdmin(data)
    //             const promiseArr = []
    //             for (const { addresses, ip } of data) {
    //                 const _setNodeAdmin = async (): Promise<BFChainGodEyes.ApiReturnType> => {
    //                     try {
    //                         const socket = await this.__wsMgr.getSocket(ip)
    //                         const data = { systemKey, systemAdminAddresses: addresses }
    //                         return await this.__wsMgr.socketEmit(socket, CHAIN_API_PATH.RESET_SYSTEM_ADMIN, data, ip)
    //                     } catch (e) {
    //                         return { success: false, ip: ip, error: e }
    //                     }
    //                 }
    //                 promiseArr.push(_setNodeAdmin())
    //             }
    //             const resultArr = await Promise.all(promiseArr)
    //             const { respData } = baseUtil.calcResult(resultArr, '批量设置管理员')
    //             this.__logOpHelper.logOp(ctx, '批量设置节点管理员', respData)
    //             for (const filename in ctx.request.files) {
    //                 const file = ctx.request.files[filename]
    //                 logger.info(`uploadNodeAdmin:delete upload file ${file.path}`)
    //                 if (fs.existsSync(file.path)) fs.unlinkSync(file.path)
    //             }
    //             ctx.body = wrapResult(HTTP_STATUS_CODE.OK, '', respData)
    //             break //弱水三千,我只取一瓢
    //         }
    //     } catch (e) {
    //         if (ctx.request.files) {
    //             for (const filename in ctx.request.files) {
    //                 const file = ctx.request.files[filename]
    //                 logger.info(`uploadNodeAdmin:delete upload file ${file.path}`)
    //                 if (fs.existsSync(file.path)) fs.unlinkSync(file.path)
    //             }
    //         }
    //         throw e
    //     }
    // }
}
