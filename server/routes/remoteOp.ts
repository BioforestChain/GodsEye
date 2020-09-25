import { CHAIN_API_PATH, SYSTEMVERIFYTYPE, HTTP_STATUS_CODE, RESPONSE_CODE, ADD_NODE_STATUS, NODE_LIST_TYPE } from '../common'
import { wrapResult } from '../helpers/wrapResult'
import { Injectable, bindThis } from '@bfchain/util'
import { LogOpHelper } from '../helpers/logOpHelper'
import { CustomError, BadRequestError } from '../helpers/moduleError/customError'
import { baseUtil } from '../helpers/utils'
import { NodeManageApi } from '../helpers/remote/nodeManageApi'
import { NodeDB } from '../db/nodeDB'
import { GensisBlockInfoDB } from '../db/gensisBlockInfoDB'
import { NodeIdentityDB } from '../db/NodeIdentityDB'
import { AddIdentityApi } from '../helpers/apiReuse/addIdentity'
import { DeleteNodeBatchApi } from '../helpers/apiReuse/deleteNodeBatch'
import { logger } from '../logger'
import { CheckRule } from '../middleware/checkArgs/CheckModel'

@Injectable()
export class RemoteOp {
    constructor(
        private __logOpHelper: LogOpHelper,
        private __nodeManageApi: NodeManageApi,
        private __nodeDB: NodeDB,
        private __gensisBlockInfoDB: GensisBlockInfoDB,
        private __nodeIdentityDB: NodeIdentityDB,
        private __addIdentityApi: AddIdentityApi,
        private __checkRule: CheckRule,
        private __deleteNodeBatchApi: DeleteNodeBatchApi
    ) {}

    /**
     * 新增节点信息
     */
    @bindThis
    async addNodeInfo(ctx: KoaContext) {
        let { name, host, accounts, password, magic, bnid } = ctx.request.body
        const { uid, bindingMagics } = ctx.userInfo!
        if (!bindingMagics.includes(magic)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION)
        const { hostname, port } = baseUtil.parseHost(host)
        //链存在否
        const gensisBlockInfo = (await this.__gensisBlockInfoDB.getOneData(
            { 'gensisBlock.magic': magic, 'gensisBlock.remark.bnid': bnid },
            {},
            { _id: 0, gensisBlock: 1 }
        )) as any
        if (!gensisBlockInfo) throw new BadRequestError(ctx, RESPONSE_CODE.CHAIN_NOT_EXIST)
        //节点名重复了吗
        if (name) {
            const nameInfo = await this.__nodeDB.getOneData({ name, magic }, {}, { magic: 1, _id: 0 })
            if (nameInfo) throw new BadRequestError(ctx, RESPONSE_CODE.NODE_NAME_ALREADY_EXIST)
        }
        //hostname是否已有记录
        const hostnameInfo = await this.__nodeDB.getOneData({ hostname, magic }, {}, { magic: 1, _id: 0 })
        if (hostnameInfo) throw new BadRequestError(ctx, RESPONSE_CODE.NODE_HOSTNAME_ALREADY_EXIST)
        //验证节点密码
        const isCanCallNode = await this.__nodeManageApi.request(hostname, port, { systemKey: password }, CHAIN_API_PATH.VERIFY_SYSTEM_KEY).catch(e => {
            throw new CustomError(RESPONSE_CODE.ADD_NODE_FAIL, e.message || e)
        })
        if (!isCanCallNode.success) throw new CustomError(RESPONSE_CODE.NODE_PASSWORD_WRONG)
        //检查链是否匹配
        const nodeSystemInfo = await this.__nodeManageApi
            .request(
                hostname,
                port,
                {
                    verifyType: SYSTEMVERIFYTYPE.SYSTEM_OWNER,
                    verifyKey: password,
                },
                CHAIN_API_PATH.GET_SYSTEM_NODE_INFO
            )
            .catch(e => {
                throw new CustomError(RESPONSE_CODE.ADD_NODE_FAIL, e.message || e)
            })
        if (!nodeSystemInfo.success || !nodeSystemInfo.data.nodeInfo || nodeSystemInfo.data.nodeInfo.magic !== magic)
            throw new BadRequestError(ctx, RESPONSE_CODE.CHAIN_NOT_MATCH)
        await this.__nodeDB.insertNode({ creator: uid, name, hostname, password, magic, bnid, port })
        const secrets: string[] = Object.values(accounts)
        const addresses: string[] = Object.keys(accounts)
        const results = await this.__addIdentityApi.execute(hostname, port, password, uid, magic, secrets, addresses)
        const respData = baseUtil.calcResult(results, '绑定受托人')
        let resultStatus = ADD_NODE_STATUS.ADD_NODE_SUCCESS_BIND_ACCOUNT_FAIL
        if (respData.successCount > 0) resultStatus = ADD_NODE_STATUS.ADD_NODE_AND_BIND_ACCOUNT_SUCCESS
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, { status: resultStatus })
    }

    /**
     * 批量新增节点信息
     */
    @bindThis
    async addNodeInfoBatch(ctx: KoaContext) {
        const { uid, bindingMagics } = ctx.userInfo!
        let { magic, bnid, nodes } = ctx.request.body
        if (!bindingMagics.includes(magic)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION)
        //链存在否
        const gensisBlockInfo = (await this.__gensisBlockInfoDB.getOneData(
            { 'gensisBlock.magic': magic, 'gensisBlock.remark.bnid': bnid },
            {},
            { _id: 0, gensisBlock: 1 }
        )) as any
        if (!gensisBlockInfo) throw new BadRequestError(ctx, RESPONSE_CODE.CHAIN_NOT_EXIST)
        const promiseArr = []
        const func = async (node: { name: string; host: string; accounts: { [key: string]: string }; password: string }) => {
            const { name, host, accounts, password } = node || {}
            const { hostname, port } = baseUtil.parseHost(host)
            let result: { type: ADD_NODE_STATUS; host: string; code?: RESPONSE_CODE } = {
                type: ADD_NODE_STATUS.ADD_NODE_AND_BIND_ACCOUNT_SUCCESS,
                host: node ? node.host : '',
            }
            try {
                await this.__checkRule.object(node, ctx)
                await this.__checkRule.object(accounts, ctx)
                await this.__checkRule.host(host, ctx).catch(e => {
                    throw new CustomError(RESPONSE_CODE.UNQUALIFIED_NODE_HOST)
                })
                if (name) {
                    //名称可选
                    await this.__checkRule.stringOfLength2_16(name, ctx).catch(e => {
                        throw new CustomError(RESPONSE_CODE.UNQUALIFIED_NODE_NAME)
                    })
                }
                await this.__checkRule.nodePassword(password, ctx).catch(e => {
                    throw new CustomError(RESPONSE_CODE.UNQUALIFIED_NODE_PASSWORD)
                })
                //节点名重复了吗
                if (name) {
                    const nameInfo = await this.__nodeDB.getOneData({ name, magic }, {}, { magic: 1, _id: 0 })
                    if (nameInfo) throw new CustomError(RESPONSE_CODE.NODE_NAME_ALREADY_EXIST)
                }
                //hostname是否已有记录
                const hostnameInfo = await this.__nodeDB.getOneData({ hostname, magic }, {}, { magic: 1, _id: 0 })
                if (hostnameInfo) throw new CustomError(RESPONSE_CODE.NODE_HOSTNAME_ALREADY_EXIST)
                //验证节点密码
                const isCanCallNode = await this.__nodeManageApi.request(hostname, port, { systemKey: password }, CHAIN_API_PATH.VERIFY_SYSTEM_KEY)
                if (!isCanCallNode.success) throw new CustomError(RESPONSE_CODE.NODE_PASSWORD_WRONG)
                //检查链是否匹配
                const nodeSystemInfo = await this.__nodeManageApi
                    .request(
                        hostname,
                        port,
                        {
                            verifyType: SYSTEMVERIFYTYPE.SYSTEM_OWNER,
                            verifyKey: password,
                        },
                        CHAIN_API_PATH.GET_SYSTEM_NODE_INFO
                    )
                    .catch(e => {
                        throw new CustomError(RESPONSE_CODE.ADD_NODE_FAIL, e.message || e)
                    })
                if (!nodeSystemInfo.success || !nodeSystemInfo.data.nodeInfo || nodeSystemInfo.data.nodeInfo.magic !== magic)
                    throw new CustomError(RESPONSE_CODE.CHAIN_NOT_MATCH)
                await this.__nodeDB.insertNode({ creator: uid, name, hostname, password, magic, bnid, port })
            } catch (e) {
                logger.error(`host:${host} e:${e}`)
                //添加节点失败
                result.type = ADD_NODE_STATUS.ADD_NODE_FAIL
                result.code = e.code ? e.code : RESPONSE_CODE.ERROR
                return result
            }
            const secrets: string[] = Object.values(accounts)
            const addresses: string[] = Object.keys(accounts)
            const bindAccountResult = await this.__addIdentityApi.execute(hostname, port, password, uid, magic, secrets, addresses)
            if (!bindAccountResult) {
                result.type = ADD_NODE_STATUS.ADD_NODE_SUCCESS_BIND_ACCOUNT_FAIL
                return result
            }
            const respData = baseUtil.calcResult(bindAccountResult, '绑定受托人')
            if (respData.successCount === 0) {
                result.type = ADD_NODE_STATUS.ADD_NODE_SUCCESS_BIND_ACCOUNT_FAIL
                return result
            }
            return result
        }
        const alreadySetNodeSet = new Set()
        const nodeNameSet = new Set()
        for (let node of nodes) {
            if (node && node.host) {
                if (alreadySetNodeSet.has(node.host)) continue
                else {
                    alreadySetNodeSet.add(node.host)
                    if (nodeNameSet.has(node.name)) throw new CustomError(RESPONSE_CODE.NODE_NAME_ALREADY_EXIST)
                    if (node.name) nodeNameSet.add(node.name)
                    promiseArr.push(func(node))
                }
            }
        }
        const resData: { [key: string]: { host: string; code?: RESPONSE_CODE }[] } = {}
        const results = await Promise.all(promiseArr)
        for (let result of results) {
            if (!resData[result.type]) resData[result.type] = []
            let obj: { host: string; code?: RESPONSE_CODE } = { host: result.host }
            if (result.code) obj.code = result.code
            resData[result.type].push(obj)
        }
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, resData)
    }

    /**
     * 添加身份
     */
    @bindThis
    async addIdentity(ctx: KoaContext) {
        let { hostname, accounts, magic } = ctx.request.body
        const { uid, bindingMagics } = ctx.userInfo!
        if (!bindingMagics.includes(magic)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION)
        const nodeInfo = await this.__nodeDB.getOneData({ hostname, magic }, {}, { _id: 0, magic: 1, bnid: 1, password: 1, port: 1 })
        if (!nodeInfo) throw new BadRequestError(ctx, RESPONSE_CODE.NODE_NOT_EXIST)
        const secrets: string[] = Object.values(accounts)
        const addresses: string[] = Object.keys(accounts)
        const results = await this.__addIdentityApi.execute(hostname, nodeInfo.port, nodeInfo.password, uid, magic, secrets, addresses)
        const respData = baseUtil.calcResult(results, '绑定受托人')
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, respData)
    }

    /**
     * 批量添加身份
     */
    @bindThis
    async addIdentityBatch(ctx: KoaContext) {
        const { uid, bindingMagics } = ctx.userInfo!
        let { magic, identityDatas /* hostname, accounts */ } = ctx.request.body
        if (!bindingMagics.includes(magic)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION)
        const func = async (hostname: string, accounts: object) => {
            const nodeInfo = await this.__nodeDB.getOneData({ hostname, magic }, {}, { _id: 0, magic: 1, bnid: 1, password: 1, port: 1 })
            if (!nodeInfo) throw new BadRequestError(ctx, RESPONSE_CODE.NODE_NOT_EXIST)
            const secrets: string[] = Object.values(accounts)
            const addresses: string[] = Object.keys(accounts)
            const results = await this.__addIdentityApi.execute(hostname, nodeInfo.port, nodeInfo.password, uid, magic, secrets, addresses)
            // const respData = baseUtil.calcResult(results, '绑定受托人')
            return baseUtil.calcResult(results, '绑定受托人')
        }
        const promiseArr = []
        for (let hostname in identityDatas) {
            const accounts = identityDatas[hostname]
            promiseArr.push(func(hostname, accounts))
        }
        const results = await Promise.all(promiseArr)
        const respData: BFChainGodEyes.ApiRetData = {
            successCount: 0,
            failCount: 0,
            successInfo: [],
            failInfo: [],
        }
        for (let result of results) {
            if (result.successCount === 0) {
                respData.failCount += result.failCount
                respData.failInfo.push(...result.failInfo)
            } else {
                respData.successCount += result.successCount
                respData.successInfo.push(...result.successInfo)
            }
        }

        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, respData)
    }

    /**
     * 删除身份
     */
    @bindThis
    async delIdentity(ctx: KoaContext) {
        const { hostname, address, magic } = ctx.request.body
        const { uid, bindingMagics } = ctx.userInfo!
        if (!bindingMagics.includes(magic)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION)
        const nodeInfo = await this.__nodeDB.getOneData({ hostname, magic }, {}, { _id: 0, magic: 1 })
        if (!nodeInfo) throw new BadRequestError(ctx, RESPONSE_CODE.NODE_NOT_EXIST)
        await this.__nodeIdentityDB.dbDelete({ address, hostname, magic })
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL)
    }

    /**
     * 获取某一节点的身份
     */
    @bindThis
    async getIdentitieList(ctx: KoaContext) {
        const { hostname, magic } = ctx.request.query
        const { uid, bindingMagics } = ctx.userInfo!
        if (!bindingMagics.includes(magic)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION)
        const nodeInfo = await this.__nodeDB.getOneData({ hostname, magic }, {}, { _id: 0, magic: 1, bnid: 1, password: 1, port: 1 })
        if (!nodeInfo) throw new BadRequestError(ctx, RESPONSE_CODE.NODE_NOT_EXIST)
        // const apiResult = await this.__nodeManageApi.request(
        //     hostname,
        //     nodeInfo.port,
        //     {
        //         verifyType: SYSTEMVERIFYTYPE.SYSTEM_OWNER,
        //         verifyKey: nodeInfo.password,
        //     },
        //     // CHAIN_API_PATH.GET_SYSTEM_DELEGATE_MUTLI
        //     CHAIN_API_PATH.GET_SYSTEM_NODE_INFO
        // )
        // if (!apiResult.success) throw new CustomError(RESPONSE_CODE.NODE_REQUEST_FAIL)
        // const delegates: string[] = apiResult.data.delegates
        // let bindingAccounts: BFChainGodEyesMongoModel.NodeIdentityMongoModel[] = []
        // if (delegates && delegates.length) {
        const identities = await this.__nodeIdentityDB.model.find({ hostname, magic }, { _id: 0, address: 1, createdAt: 1, updatedAt: 1 })
        // }
        // const unboundAccounts = await this.__nodeIdentityDB.model.find(
        //     { hostname, magic, address: { $nin: delegates } },
        //     { _id: 0, address: 1, createdAt: 1, updatedAt: 1 }
        // )
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, identities)
    }

    /**
     * 绑定身份
     */
    @bindThis
    async bindingIdentityBatch(ctx: KoaContext) {
        const { hostnames, magic } = ctx.request.body
        const { uid, bindingMagics } = ctx.userInfo!
        if (!bindingMagics.includes(magic)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION)
        const func = async (hostname: string) => {
            const nodeInfo = await this.__nodeDB.getOneData({ hostname, magic }, {}, { _id: 0, magic: 1, bnid: 1, password: 1, port: 1 })
            if (!nodeInfo) throw new BadRequestError(ctx, RESPONSE_CODE.NODE_NOT_EXIST)
            const identities = await this.__nodeIdentityDB.model.find({ hostname, magic }, { _id: 0, key: 1, address: 1 })
            const secrets: string[] = []
            const addresses: string[] = []
            for (let identity of identities) {
                secrets.push(identity.key)
                addresses.push(identity.address)
            }
            const apiResult = await this.__addIdentityApi.execute(hostname, nodeInfo.port, nodeInfo.password, uid, magic, secrets, addresses)
            return baseUtil.calcResult(apiResult, '绑定受托人')
        }
        const promiseArr = []
        for (let hostname of hostnames) {
            promiseArr.push(func(hostname))
        }
        const results = await Promise.all(promiseArr)
        const respData: BFChainGodEyes.ApiRetData = {
            successCount: 0,
            failCount: 0,
            successInfo: [],
            failInfo: [],
        }
        for (let result of results) {
            if (result.successCount === 0) {
                respData.failCount++
                respData.failInfo.push(...result.failInfo)
            } else {
                respData.successCount++
                respData.successInfo.push(...result.successInfo)
            }
        }
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, respData)
    }

    /**
     * 批量关闭节点
     */
    @bindThis
    async closeNodeBatch(ctx: KoaContext) {
        const { hostnames, magic } = ctx.request.body
        const { bindingMagics } = ctx.userInfo!
        if (!bindingMagics.includes(magic)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION)
        const promiseArr = []
        const func = async (hostname: string): Promise<BFChainGodEyes.ApiReturnType> => {
            const nodeInfo = await this.__nodeDB.getOneData({ hostname, magic }, {}, { _id: 0, hostname: 1, password: 1, port: 1 })
            if (!nodeInfo)
                return {
                    success: false,
                    hostname,
                    port: undefined,
                    message: `cannot find this node:hostname ${hostname}`,
                }
            try {
                return await this.__nodeManageApi.request(
                    hostname,
                    nodeInfo.port,
                    {
                        verifyType: SYSTEMVERIFYTYPE.SYSTEM_OWNER,
                        verifyKey: nodeInfo.password,
                        isShutdown: false,
                    },
                    CHAIN_API_PATH.SAFETY_CLOSE
                )
            } catch (e) {
                return {
                    success: false,
                    hostname,
                    port: nodeInfo.port,
                    message: `connect error:hostname ${hostname} ${e}`,
                }
            }
        }
        for (const hostname of hostnames) {
            promiseArr.push(func(hostname))
        }
        const results = await Promise.all(promiseArr)
        const respData = baseUtil.calcResult(results, '关闭节点')
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, respData)
    }

    /**
     * 批量修改密码
     */
    @bindThis
    async changePasswordBatch(ctx: KoaContext) {
        const { data, magic, onlyLocal } = ctx.request.body
        const { bindingMagics } = ctx.userInfo!
        if (!bindingMagics.includes(magic)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION)
        const promiseArr = []
        const func = async (
            hostname: string,
            oldPassword: string,
            newPassword: string,
            newEncryptedPassword: string,
            accounts: { [key: string]: string }
        ): Promise<BFChainGodEyes.ApiReturnType> => {
            const nodeInfo = await this.__nodeDB.getOneData({ hostname, magic }, {}, { _id: 0, hostname: 1, password: 1, port: 1 })
            if (!nodeInfo)
                return {
                    success: false,
                    hostname,
                    port: undefined,
                    message: `cannot find this node:hostname ${hostname}`,
                }
            if (oldPassword === newPassword)
                return {
                    success: false,
                    hostname,
                    port: nodeInfo.port,
                    message: `same oldPassword and newPassword:hostname ${hostname}`,
                }
            try {
                let result: BFChainGodEyes.ApiReturnType = {
                    success: true,
                    hostname,
                    port: nodeInfo.port,
                    message: `success`,
                }
                if (onlyLocal === true) {
                } else {
                    result = await this.__nodeManageApi.request(
                        hostname,
                        nodeInfo.port,
                        {
                            systemKeyOld: oldPassword,
                            systemKeyNew: newEncryptedPassword,
                            newKeyDecryptEnable: true,
                        },
                        CHAIN_API_PATH.SET_SYSTEM_KEY
                    )
                }
                if (result && result.success) {
                    await this.__nodeDB.model.updateOne({ hostname, magic }, { $set: { password: newPassword } })
                    //只有远程节点修改成功才更新身份的密钥
                    const subFunc = async (address: string, secret: string) => {
                        await this.__nodeIdentityDB.model.updateOne({ address, hostname, magic }, { $set: { key: secret } })
                    }
                    const subPromiseArr = []
                    for (let address in accounts) {
                        subPromiseArr.push(subFunc(address, accounts[address]))
                    }
                    await Promise.all(subPromiseArr)
                }
                return result
            } catch (e) {
                return {
                    success: false,
                    hostname,
                    port: nodeInfo.port,
                    message: `connect error:hostname ${hostname} ${e}`,
                }
            }
        }
        for (let hostname in data) {
            const passwordData = data[hostname]
            promiseArr.push(func(hostname, passwordData.oldPassword, passwordData.newPassword, passwordData.newEncryptedPassword, passwordData.accounts))
        }
        const results = await Promise.all(promiseArr)
        const respData = baseUtil.calcResult(results, '修改密码')
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, respData)
    }

    /**
     * 获取身份加密后的密钥
     */
    @bindThis
    async getIdentitySecerts(ctx: KoaContext) {
        const { hostname, magic } = ctx.request.query
        const { bindingMagics } = ctx.userInfo!
        if (!bindingMagics.includes(magic)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION)
        const nodeInfo = await this.__nodeDB.getOneData({ hostname, magic }, {}, { _id: 0, magic: 1 })
        if (!nodeInfo) throw new BadRequestError(ctx, RESPONSE_CODE.NODE_NOT_EXIST)
        const identities = await this.__nodeIdentityDB.model.find({ hostname, magic }, { _id: 0, address: 1, key: 1 })
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, identities)
    }

    /**
     * 修改身份密钥
     */
    @bindThis
    async setIdentitySecertsAndNodePassword(ctx: KoaContext) {
        const { hostname, magic, accounts, newPassword } = ctx.request.body
        const { bindingMagics } = ctx.userInfo!
        if (!bindingMagics.includes(magic)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION)
        const nodeInfo = await this.__nodeDB.getOneData({ hostname, magic }, {}, { _id: 0, magic: 1, bnid: 1, password: 1, port: 1 })
        if (!nodeInfo) throw new BadRequestError(ctx, RESPONSE_CODE.NODE_NOT_EXIST)
        const func = async (address: string, secret: string) => {
            await this.__nodeIdentityDB.model.updateOne({ address, hostname, magic }, { $set: { key: secret } })
        }
        const promiseArr = []
        for (let address in accounts) {
            promiseArr.push(func(address, accounts[address]))
        }
        await this.__nodeDB.model.updateOne({ hostname, magic }, { $set: { password: newPassword } })
        await Promise.all(promiseArr)
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL)
    }

    /**
     * 批量刪除節點
     */
    @bindThis
    async delNodeBatch(ctx: KoaContext) {
        const { hostnames, magic } = ctx.request.body
        const { bindingMagics } = ctx.userInfo!
        if (!bindingMagics.includes(magic)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION)
        await this.__deleteNodeBatchApi.execute(hostnames, magic)
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL)
    }

    /**
     * 获取节点列表
     */
    @bindThis
    async getNodeList(ctx: KoaContext) {
        const { magic } = ctx.request.query
        const { bindingMagics } = ctx.userInfo!
        if (!bindingMagics.includes(magic)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION)
        const myNodes = await this.__nodeDB.model.find(
            { magic },
            { _id: 0, updatedAt: 1, createdAt: 1, creator: 1, hostname: 1, port: 1, magic: 1, password: 1, name: 1 }
        )
        const func = async (node: BFChainGodEyesMongoModel.NodeInfoMongoModel) => {
            let result: {
                type: NODE_LIST_TYPE
                hostname: string
                port: number
                createdAt: Date
                updatedAt: Date
                delegates: string[]
                name?: string
                password: string
            } = {
                type: NODE_LIST_TYPE.HAVE_NOT_IDENTITY,
                hostname: node ? node.hostname : '',
                port: node.port,
                createdAt: (node as any).createdAt,
                updatedAt: (node as any).updatedAt,
                delegates: [],
                name: node.name,
                password: node.password,
            }
            const haveData = await this.__nodeIdentityDB.getOneData({ hostname: node.hostname, magic }, {}, { _id: 0, hostname: 1 })
            if (haveData) {
                result.type = NODE_LIST_TYPE.HAVE_IDENTITY
                return result
            } else {
                result.type = NODE_LIST_TYPE.HAVE_NOT_IDENTITY
                return result
            }
        }
        const promiseArr = []
        for (let node of myNodes) {
            promiseArr.push(func(node))
        }
        const resData: { [key: string]: { hostname: string; port: number; createdAt: Date; updatedAt: Date; delegates: string[] }[] } = {}
        const results = await Promise.all(promiseArr)
        for (let result of results) {
            if (!resData[result.type]) resData[result.type] = []
            let obj: { hostname: string; port: number; createdAt: Date; updatedAt: Date; delegates: string[]; name?: string; password: string } = {
                hostname: result.hostname,
                port: result.port,
                createdAt: result.createdAt,
                updatedAt: result.updatedAt,
                delegates: result.delegates,
                name: result.name,
                password: result.password,
            }
            resData[result.type].push(obj)
        }
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, resData)
    }

    /**
     * 代理請求節點
     */
    @bindThis
    async proxy(ctx: KoaContext) {
        const { hostname, port, data, apiPath, magic } = ctx.request.body
        const { bindingMagics } = ctx.userInfo!
        if (!bindingMagics.includes(magic)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION)
        const nodeInfo = await this.__nodeDB.getOneData({ hostname, magic }, {}, { _id: 0, magic: 1, bnid: 1, password: 1, port: 1 })
        if (!nodeInfo) throw new BadRequestError(ctx, RESPONSE_CODE.NODE_NOT_EXIST)
        if (data.hasOwnProperty('verifyKey') && !data['verifyKey']) {
            data.verifyKey = nodeInfo.password
        } else if (data.hasOwnProperty('systemKey') && !data['systemKey']) {
            data.systemKey = nodeInfo.password
        }
        const result = await this.__nodeManageApi.request(hostname, port || nodeInfo.port, data, apiPath)
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, result)
    }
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
