import { CHAIN_API_PATH, SYSTEMVERIFYTYPE, HTTP_STATUS_CODE, RESPONSE_CODE, ADD_NODE_STATUS, NODE_LIST_TYPE, ROLE } from '../common'
import { wrapResult } from '../helpers/wrapResult'
import { Injectable, bindThis } from '@bfchain/util'
import { LogOpHelper } from '../helpers/logOpHelper'
import { CustomError, BadRequestError } from '../helpers/moduleError/customError'
import { baseUtil } from '../helpers/utils'
import { NodeManageApi } from '../helpers/remote/nodeManageApi'
import { NodeDB } from '../db/nodeDB'
import { GensisBlockInfoDB } from '../db/gensisBlockInfoDB'
import { NodeIdentityDB } from '../db/NodeIdentityDB'
import { OperationalHelper } from '../helpers/operationalHelper'
import { logger } from '../logger'
import { CheckRule } from '../middleware/checkArgs/CheckModel'
import { SetApiTag } from '../helpers/apiTagHelper'
import { format } from 'util'

@Injectable()
export class RemoteOp {
    constructor(
        private __logOpHelper: LogOpHelper,
        private __nodeManageApi: NodeManageApi,
        private __nodeDB: NodeDB,
        private __gensisBlockInfoDB: GensisBlockInfoDB,
        private __nodeIdentityDB: NodeIdentityDB,
        private __checkRule: CheckRule,
        private __operationalHelper: OperationalHelper
    ) {}

    /**
     * 新增节点信息
     */
    @SetApiTag('ADD_NODE')
    async addNodeInfo(ctx: KoaContext) {
        let { name, host, accounts, password, gensisBlockSignature } = ctx.request.body
        const { uid } = ctx.userInfo!
        if (!this.__operationalHelper.isCanOperateChain(ctx.userInfo!, gensisBlockSignature)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION)
        const { hostname, port } = baseUtil.parseHost(host)
        //链存在否
        const gensisBlockInfo = await this.__gensisBlockInfoDB.isChainExist(gensisBlockSignature)
        if (!gensisBlockInfo) throw new BadRequestError(ctx, RESPONSE_CODE.CHAIN_NOT_EXIST)
        //节点名重复了吗
        if (name) {
            const nameInfo = await this.__nodeDB.getOneData({ name, gensisBlockSignature }, {}, { gensisBlockSignature: 1, _id: 0 })
            if (nameInfo) throw new BadRequestError(ctx, RESPONSE_CODE.NODE_NAME_ALREADY_EXIST)
        }
        //hostname是否已有记录
        const hostnameInfo = await this.__nodeDB.getOneData({ hostname, gensisBlockSignature }, {}, { gensisBlockSignature: 1, _id: 0 })
        if (hostnameInfo) throw new BadRequestError(ctx, RESPONSE_CODE.NODE_HOSTNAME_ALREADY_EXIST)
        // //验证节点密码
        // const isCanCallNode = await this.__nodeManageApi.request(hostname, port, { systemKey: password }, CHAIN_API_PATH.VERIFY_SYSTEM_KEY).catch(e => {
        //     throw new CustomError(RESPONSE_CODE.ADD_NODE_FAIL, e.message || e)
        // })
        // if (!isCanCallNode.success) throw new CustomError(RESPONSE_CODE.NODE_PASSWORD_WRONG)
        // //检查链是否匹配
        // const nodeSystemInfo = await this.__nodeManageApi
        //     .request(
        //         hostname,
        //         port,
        //         {
        //             verifyType: SYSTEMVERIFYTYPE.SYSTEM_OWNER,
        //             verifyKey: password,
        //         },
        //         CHAIN_API_PATH.GET_SYSTEM_NODE_INFO
        //     )
        //     .catch(e => {
        //         throw new CustomError(RESPONSE_CODE.ADD_NODE_FAIL, e.message || e)
        //     })
        // if (!nodeSystemInfo.success || !nodeSystemInfo.data.nodeInfo || nodeSystemInfo.data.nodeInfo.gensisBlockSignature !== gensisBlockSignature)
        //     throw new BadRequestError(ctx, RESPONSE_CODE.CHAIN_NOT_MATCH)
        const nodeInsertInfo = new this.__nodeDB.model({ creator: uid, name, hostname, password, gensisBlockSignature, port })
        const insertResult = await nodeInsertInfo.save()
        // await this.__nodeDB.insertNode({ creator: uid, name, hostname, password, gensisBlockSignature, port })
        const secrets: { key: string; secondKey?: string }[] = Object.values(accounts)
        const addresses: string[] = Object.keys(accounts)
        const results = await this.__operationalHelper.setAndBindIdentity(hostname, port, password, uid, gensisBlockSignature, secrets, addresses)
        const respData = baseUtil.calcResult(results, '绑定身份')
        this.__logOpHelper.logOp(ctx, '绑定身份', respData)
        let resultStatus = ADD_NODE_STATUS.ADD_NODE_SUCCESS_BIND_ACCOUNT_FAIL
        if (respData.successCount > 0) resultStatus = ADD_NODE_STATUS.ADD_NODE_AND_BIND_ACCOUNT_SUCCESS
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, { status: resultStatus, _id: insertResult._id })
    }

    /**
     * 批量新增节点信息
     */
    @SetApiTag('ADD_NODE_BATCH')
    async addNodeInfoBatch(ctx: KoaContext) {
        const { uid } = ctx.userInfo!
        let { gensisBlockSignature, nodes } = ctx.request.body
        const logOpResults: BFChainGodEyes.ApiReturnType[] = []
        if (!this.__operationalHelper.isCanOperateChain(ctx.userInfo!, gensisBlockSignature)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION)
        //链存在否
        const gensisBlockInfo = await this.__gensisBlockInfoDB.isChainExist(gensisBlockSignature)
        if (!gensisBlockInfo) throw new BadRequestError(ctx, RESPONSE_CODE.CHAIN_NOT_EXIST)
        const promiseArr = []
        const func = async (node: { name: string; host: string; accounts: { [key: string]: { key: string; secondKey?: string } }; password: string }) => {
            const { name, host, accounts, password } = node || {}
            const { hostname, port } = baseUtil.parseHost(host)
            let result: { type: ADD_NODE_STATUS; host: string; code?: RESPONSE_CODE; _id?: string } = {
                type: ADD_NODE_STATUS.ADD_NODE_AND_BIND_ACCOUNT_SUCCESS,
                host: node ? node.host : '',
            }
            try {
                await this.__checkRule.object(node, ctx)
                await this.__checkRule.identities(accounts, ctx)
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
                    const nameInfo = await this.__nodeDB.getOneData({ name, gensisBlockSignature }, {}, { gensisBlockSignature: 1, _id: 0 })
                    if (nameInfo) throw new CustomError(RESPONSE_CODE.NODE_NAME_ALREADY_EXIST)
                }
                //hostname是否已有记录
                const hostnameInfo = await this.__nodeDB.getOneData({ hostname, gensisBlockSignature }, {}, { gensisBlockSignature: 1, _id: 0 })
                if (hostnameInfo) throw new CustomError(RESPONSE_CODE.NODE_HOSTNAME_ALREADY_EXIST)
                // //验证节点密码
                // const isCanCallNode = await this.__nodeManageApi.request(hostname, port, { systemKey: password }, CHAIN_API_PATH.VERIFY_SYSTEM_KEY)
                // if (!isCanCallNode.success) throw new CustomError(RESPONSE_CODE.NODE_PASSWORD_WRONG, isCanCallNode.message)
                // //检查链是否匹配
                // const nodeSystemInfo = await this.__nodeManageApi
                //     .request(
                //         hostname,
                //         port,
                //         {
                //             verifyType: SYSTEMVERIFYTYPE.SYSTEM_OWNER,
                //             verifyKey: password,
                //         },
                //         CHAIN_API_PATH.GET_SYSTEM_NODE_INFO
                //     )
                //     .catch(e => {
                //         throw new CustomError(RESPONSE_CODE.ADD_NODE_FAIL, e.message || e)
                //     })
                // if (!nodeSystemInfo.success || !nodeSystemInfo.data.nodeInfo || nodeSystemInfo.data.nodeInfo.gensisBlockSignature !== gensisBlockSignature)
                //     throw new CustomError(RESPONSE_CODE.CHAIN_NOT_MATCH)
                // await this.__nodeDB.insertNode({ creator: uid, name, hostname, password, gensisBlockSignature, port })
                const nodeInsertInfo = new this.__nodeDB.model({ creator: uid, name, hostname, password, gensisBlockSignature, port })
                const insertResult = await nodeInsertInfo.save()
                result._id = insertResult._id
            } catch (e) {
                logger.error(`host:${host} e:`, e.message || e)
                //添加节点失败
                result.type = ADD_NODE_STATUS.ADD_NODE_FAIL
                result.code = e instanceof CustomError ? e.code : RESPONSE_CODE.ERROR
                return result
            }
            try {
                const secrets: { key: string; secondKey?: string }[] = Object.values(accounts)
                const addresses: string[] = Object.keys(accounts)
                const bindAccountResult = await this.__operationalHelper.setAndBindIdentity(
                    hostname,
                    port,
                    password,
                    uid,
                    gensisBlockSignature,
                    secrets,
                    addresses
                )
                if (!bindAccountResult) {
                    result.type = ADD_NODE_STATUS.ADD_NODE_SUCCESS_BIND_ACCOUNT_FAIL
                    return result
                }
                logOpResults.push(...bindAccountResult)
                const respData = baseUtil.calcResult(bindAccountResult, '绑定身份')
                if (respData.successCount === 0) {
                    result.type = ADD_NODE_STATUS.ADD_NODE_SUCCESS_BIND_ACCOUNT_FAIL
                    return result
                }
            } catch (e) {
                result.code = e instanceof CustomError ? e.code : RESPONSE_CODE.ERROR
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
            let obj: { host: string; code?: RESPONSE_CODE; _id?: string } = { host: result.host }
            if (result.code) obj.code = result.code
            if (result._id) obj._id = result._id
            resData[result.type].push(obj)
        }
        const respData = baseUtil.calcResult(logOpResults, '绑定身份')
        this.__logOpHelper.logOp(ctx, '绑定身份', respData)
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, resData)
    }

    /**
     * 添加身份
     */
    @SetApiTag('ADD_IDENTITY')
    async addIdentity(ctx: KoaContext) {
        let { hostname, accounts, gensisBlockSignature } = ctx.request.body
        const { uid, role } = ctx.userInfo!
        if (!this.__operationalHelper.isCanOperateChain(ctx.userInfo!, gensisBlockSignature)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION)
        const nodeInfo = await this.__nodeDB.getOneData(
            { hostname, gensisBlockSignature },
            {},
            { _id: 0, gensisBlockSignature: 1, password: 1, port: 1, creator: 1 }
        )
        if (!nodeInfo) throw new BadRequestError(ctx, RESPONSE_CODE.NODE_NOT_EXIST)
        if (nodeInfo.creator !== uid && role !== ROLE.SUPER_ADMIN) throw new BadRequestError(ctx, RESPONSE_CODE.PERMISSION_DENIED)
        const secrets: { key: string; secondKey?: string }[] = Object.values(accounts)
        const addresses: string[] = Object.keys(accounts)
        const results = await this.__operationalHelper.setAndBindIdentity(
            hostname,
            nodeInfo.port,
            nodeInfo.password,
            uid,
            gensisBlockSignature,
            secrets,
            addresses
        )
        const respData = baseUtil.calcResult(results, '绑定身份')
        this.__logOpHelper.logOp(ctx, '绑定身份', respData)
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, respData)
    }

    /**
     * 批量添加身份
     */
    @SetApiTag('ADD_IDENTITY_BATCH')
    async addIdentityBatch(ctx: KoaContext) {
        const { uid, role } = ctx.userInfo!
        let { gensisBlockSignature, identityDatas /* hostname, accounts */ } = ctx.request.body
        if (!this.__operationalHelper.isCanOperateChain(ctx.userInfo!, gensisBlockSignature)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION)
        const func = async (hostname: string, accounts: object) => {
            const nodeInfo = await this.__nodeDB.getOneData(
                { hostname, gensisBlockSignature },
                {},
                { _id: 0, gensisBlockSignature: 1, password: 1, port: 1, creator: 1 }
            )
            if (!nodeInfo) throw new BadRequestError(ctx, RESPONSE_CODE.NODE_NOT_EXIST)
            if (nodeInfo.creator !== uid && role !== ROLE.SUPER_ADMIN) throw new BadRequestError(ctx, RESPONSE_CODE.PERMISSION_DENIED)
            const secrets: { key: string; secondKey?: string }[] = Object.values(accounts)
            const addresses: string[] = Object.keys(accounts)
            const results = await this.__operationalHelper.setAndBindIdentity(
                hostname,
                nodeInfo.port,
                nodeInfo.password,
                uid,
                gensisBlockSignature,
                secrets,
                addresses
            )
            return baseUtil.calcResult(results, '绑定身份')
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
        this.__logOpHelper.logOp(ctx, '绑定身份', respData)
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, respData)
    }

    /**
     * 删除身份
     */
    @SetApiTag('DELETE_IDENTITY_BATCH')
    async delIdentityBatch(ctx: KoaContext) {
        const { hostname, addresses, gensisBlockSignature } = ctx.request.body
        const { uid, role } = ctx.userInfo!
        if (!this.__operationalHelper.isCanOperateChain(ctx.userInfo!, gensisBlockSignature)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION)
        const nodeInfo = await this.__nodeDB.getOneData({ hostname, gensisBlockSignature }, {}, { _id: 0, gensisBlockSignature: 1, creator: 1 })
        if (!nodeInfo) throw new BadRequestError(ctx, RESPONSE_CODE.NODE_NOT_EXIST)
        if (nodeInfo.creator !== uid && role !== ROLE.SUPER_ADMIN) throw new BadRequestError(ctx, RESPONSE_CODE.PERMISSION_DENIED)
        await this.__nodeIdentityDB.model.remove({ address: { $in: addresses }, hostname, gensisBlockSignature })
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL)
    }

    /**
     * 获取某一节点的身份
     */
    @SetApiTag('GET_IDENTITY_LIST')
    async getIdentitieList(ctx: KoaContext) {
        const { hostname, gensisBlockSignature } = ctx.request.query
        if (!this.__operationalHelper.isCanOperateChain(ctx.userInfo!, gensisBlockSignature)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION)
        const nodeInfo = await this.__nodeDB.getOneData({ hostname, gensisBlockSignature }, {}, { _id: 0, gensisBlockSignature: 1, password: 1, port: 1 })
        if (!nodeInfo) throw new BadRequestError(ctx, RESPONSE_CODE.NODE_NOT_EXIST)
        // const identities = await this.__nodeIdentityDB.model.find({ hostname, gensisBlockSignature }, { _id: 0, address: 1, createdAt: 1, updatedAt: 1 })
        const identities = await this.__nodeIdentityDB.model.find(
            { hostname, gensisBlockSignature, nodePassword: nodeInfo.password },
            { _id: 0, address: 1, createdAt: 1, updatedAt: 1 }
        )
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, identities)
    }

    /**
     * 绑定身份
     */
    @SetApiTag('BIND_IDENTITY_BATCH')
    async bindingIdentityBatch(ctx: KoaContext) {
        const { hostnames, gensisBlockSignature } = ctx.request.body
        const { uid } = ctx.userInfo!
        if (!this.__operationalHelper.isCanOperateChain(ctx.userInfo!, gensisBlockSignature)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION)
        const func = async (hostname: string) => {
            const nodeInfo = await this.__nodeDB.getOneData({ hostname, gensisBlockSignature }, {}, { _id: 0, gensisBlockSignature: 1, password: 1, port: 1 })
            if (!nodeInfo) throw new BadRequestError(ctx, RESPONSE_CODE.NODE_NOT_EXIST)
            const identities = await this.__nodeIdentityDB.model.find(
                { hostname, gensisBlockSignature, nodePassword: nodeInfo.password },
                { _id: 0, key: 1, address: 1, secondKey: 1 }
            )
            const secrets: { key: string; secondKey?: string }[] = []
            const addresses: string[] = []
            for (let identity of identities) {
                secrets.push({ key: identity.key, secondKey: identity.secondKey })
                addresses.push(identity.address)
            }
            const apiResult = await this.__operationalHelper.setAndBindIdentity(
                hostname,
                nodeInfo.port,
                nodeInfo.password,
                uid,
                gensisBlockSignature,
                secrets,
                addresses
            )
            return baseUtil.calcResult(apiResult, '绑定身份')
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
            respData.failCount += result.failCount
            respData.successCount += result.successCount
            respData.failInfo.push(...result.failInfo)
            respData.successInfo.push(...result.successInfo)
        }
        this.__logOpHelper.logOp(ctx, '绑定身份', respData)
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, respData)
    }

    /**
     * 批量关闭节点
     */
    @SetApiTag('CLOSE_NODE_BATCH')
    async closeNodeBatch(ctx: KoaContext) {
        const { data, gensisBlockSignature } = ctx.request.body
        if (!this.__operationalHelper.isCanOperateChain(ctx.userInfo!, gensisBlockSignature)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION)
        const promiseArr = []
        const func = async (hostname: string, password: string): Promise<BFChainGodEyes.ApiReturnType> => {
            const nodeInfo = await this.__nodeDB.getOneData({ hostname, gensisBlockSignature }, {}, { _id: 0, hostname: 1, port: 1 })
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
                        verifyKey: password,
                        isShutdown: false,
                    },
                    CHAIN_API_PATH.SAFETY_CLOSE,
                    gensisBlockSignature
                )
            } catch (e) {
                return {
                    success: false,
                    hostname,
                    port: nodeInfo.port,
                    message: `connect error:hostname ${hostname} ${format(e)}`,
                }
            }
        }
        for (const hostname in data) {
            const password = data[hostname]
            promiseArr.push(func(hostname, password))
        }
        const results = await Promise.all(promiseArr)
        const respData = baseUtil.calcResult(results, '关闭节点')
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, respData)
    }

    /**
     * 批量修改密码
     */
    @SetApiTag('CHANGE_NODE_PASSWORD_BATCH')
    async changePasswordBatch(ctx: KoaContext) {
        const { data, gensisBlockSignature, onlyLocal } = ctx.request.body
        if (!this.__operationalHelper.isCanOperateChain(ctx.userInfo!, gensisBlockSignature)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION)
        const promiseArr = []
        const func = async (
            hostname: string,
            oldPassword: string,
            newPassword: string,
            newEncryptedPassword: string,
            accounts: {
                [key: string]: {
                    key: string
                    secondKey?: string
                }
            }
        ): Promise<BFChainGodEyes.ApiReturnType> => {
            const nodeInfo = await this.__nodeDB.getOneData({ hostname, gensisBlockSignature }, {}, { _id: 0, hostname: 1, password: 1, port: 1 })
            if (!nodeInfo)
                return {
                    success: false,
                    hostname,
                    port: undefined,
                    message: `cannot find this node:hostname ${hostname}`,
                }
            if (!onlyLocal && oldPassword === newPassword)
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
                        CHAIN_API_PATH.SET_SYSTEM_KEY,
                        gensisBlockSignature
                    )
                }
                if (result && result.success) {
                    await this.__nodeDB.model.updateOne({ hostname, gensisBlockSignature }, { $set: { password: newPassword } })
                    //只有远程节点修改成功才更新身份的密钥
                    const subFunc = async (
                        address: string,
                        secret: {
                            key: string
                            secondKey?: string
                        }
                    ) => {
                        await this.__nodeIdentityDB.model.updateOne(
                            { address, hostname, gensisBlockSignature },
                            { $set: { key: secret.key, secondKey: secret.secondKey } }
                        )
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
                    message: `connect error:hostname ${hostname} ${format(e)}`,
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
    @SetApiTag('GET_IDENTITY_SECRET_BATCH')
    async getIdentitySecerts(ctx: KoaContext) {
        const { hostnames, gensisBlockSignature } = ctx.request.body
        if (!this.__operationalHelper.isCanOperateChain(ctx.userInfo!, gensisBlockSignature)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION)
        const respData: { [hostname: string]: { address: string; key: string; secondKey?: string }[] } = {}
        const func = async (hostname: string) => {
            const nodeInfo = await this.__nodeDB.getOneData({ hostname, gensisBlockSignature }, {}, { _id: 0, gensisBlockSignature: 1 })
            if (!nodeInfo) throw new BadRequestError(ctx, RESPONSE_CODE.NODE_NOT_EXIST, hostname)
            const identities = await this.__nodeIdentityDB.model.find({ hostname, gensisBlockSignature }, { _id: 0, address: 1, key: 1, secondKey: 1 })
            respData[hostname] = identities || []
        }
        const promiseArr = []
        for (let hostname of hostnames) {
            promiseArr.push(func(hostname))
        }
        await Promise.all(promiseArr)
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, respData)
    }

    /**
     * 修改身份密钥
     */
    @SetApiTag('SET_IDENTITY_SECRET_BATCH')
    async setIdentitySecertsAndNodePassword(ctx: KoaContext) {
        const { hostname, gensisBlockSignature, accounts, newPassword } = ctx.request.body
        if (!this.__operationalHelper.isCanOperateChain(ctx.userInfo!, gensisBlockSignature)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION)
        const nodeInfo = await this.__nodeDB.getOneData({ hostname, gensisBlockSignature }, {}, { _id: 0, gensisBlockSignature: 1, password: 1, port: 1 })
        if (!nodeInfo) throw new BadRequestError(ctx, RESPONSE_CODE.NODE_NOT_EXIST)
        const func = async (
            address: string,
            secret: {
                key: string
                secondKey?: string
            }
        ) => {
            await this.__nodeIdentityDB.model.updateOne({ address, hostname, gensisBlockSignature }, { $set: { key: secret.key, secondKey: secret.secondKey } })
        }
        const promiseArr = []
        for (let address in accounts) {
            promiseArr.push(func(address, accounts[address]))
        }
        await this.__nodeDB.model.updateOne({ hostname, gensisBlockSignature }, { $set: { password: newPassword } })
        await Promise.all(promiseArr)
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL)
    }

    /**
     * 批量刪除節點
     */
    @SetApiTag('DEL_NODE_BATCH')
    async delNodeBatch(ctx: KoaContext) {
        const { hostnames, gensisBlockSignature } = ctx.request.body
        const { uid, role } = ctx.userInfo!
        if (!this.__operationalHelper.isCanOperateChain(ctx.userInfo!, gensisBlockSignature)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION)
        const nodes = await this.__nodeDB.model.find({ hostname: { $in: hostnames }, gensisBlockSignature }, { _id: 0, creator: 1, hostname: 1 })
        for (let node of nodes) {
            if (role !== ROLE.SUPER_ADMIN && node.creator !== uid) throw new BadRequestError(ctx, RESPONSE_CODE.PERMISSION_DENIED, `hostname: ${node.hostname}`)
        }
        await this.__operationalHelper.deleteNodeBatch(hostnames, gensisBlockSignature)
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL)
    }

    /**
     * 获取节点列表
     */
    @SetApiTag('GET_NODE_LIST')
    async getNodeList(ctx: KoaContext) {
        const { gensisBlockSignature, uid } = ctx.request.query
        if (!this.__operationalHelper.isCanOperateChain(ctx.userInfo!, gensisBlockSignature)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION)
        const myNodes = await this.__nodeDB.model.find(
            { gensisBlockSignature, uid }
            // { _id: 0, updatedAt: 1, createdAt: 1, creator: 1, hostname: 1, port: 1, gensisBlockSignature: 1, password: 1, name: 1 }
        )
        const func = async (node: BFChainGodEyesMongoModel.NodeInfoMongoModel) => {
            let result = {
                _id: node._id,
                type: NODE_LIST_TYPE.HAVE_NOT_IDENTITY,
                hostname: node ? node.hostname : '',
                port: node.port,
                createdAt: (node as any).createdAt,
                updatedAt: (node as any).updatedAt,
                name: node.name,
                password: node.password,
                creator: node.creator,
            }
            const haveData = await this.__nodeIdentityDB.getOneData(
                { hostname: node.hostname, gensisBlockSignature, nodePassword: node.password },
                {},
                { _id: 0, hostname: 1 }
            )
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
        const resData: { [key: string]: { hostname: string; port: number; createdAt: Date; updatedAt: Date }[] } = {}
        const results = await Promise.all(promiseArr)
        for (let result of results) {
            if (!resData[result.type]) resData[result.type] = []
            let obj = {
                _id: result._id,
                hostname: result.hostname,
                port: result.port,
                createdAt: result.createdAt,
                updatedAt: result.updatedAt,
                name: result.name,
                password: result.password,
                creator: result.creator,
            }
            resData[result.type].push(obj)
        }
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, resData)
    }

    /**
     * 代理請求節點
     */
    @SetApiTag('PROXY_NODE')
    async proxy(ctx: KoaContext) {
        const { hostname, port, data, apiPath, gensisBlockSignature } = ctx.request.body
        if (!this.__operationalHelper.isCanOperateChain(ctx.userInfo!, gensisBlockSignature)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION)
        const nodeInfo = await this.__nodeDB.getOneData({ hostname, gensisBlockSignature }, {}, { _id: 0, gensisBlockSignature: 1, password: 1, port: 1 })
        if (!nodeInfo) throw new BadRequestError(ctx, RESPONSE_CODE.NODE_NOT_EXIST)
        if (data.hasOwnProperty('verifyKey') && !data['verifyKey']) {
            data.verifyKey = nodeInfo.password
        } else if (data.hasOwnProperty('systemKey') && !data['systemKey']) {
            data.systemKey = nodeInfo.password
        }
        const result = await this.__nodeManageApi.request(hostname, port || nodeInfo.port, data, apiPath, gensisBlockSignature)
        // if (apiPath === CHAIN_API_PATH.SET_SYSTEM_CONFIG) {
        //     const respData = baseUtil.calcResult([result], '修改配置')
        //     this.__logOpHelper.logOp(ctx, '修改配置', respData)
        // }
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, result)
    }

    @SetApiTag('SET_NODE_CONFIG_BATCH')
    async setNodeConfigBatch(ctx: KoaContext) {
        const { hostnames, gensisBlockSignature, config } = ctx.request.body
        if (!this.__operationalHelper.isCanOperateChain(ctx.userInfo!, gensisBlockSignature)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION)
        const nodes = await this.__nodeDB.model.find({ hostname: { $in: hostnames }, gensisBlockSignature }, { _id: 0, port: 1, hostname: 1, password: 1 })
        const func = async (node: { port: number; hostname: string; password: string }) => {
            try {
                const result = await this.__nodeManageApi.request(
                    node.hostname,
                    node.port,
                    {
                        verifyType: SYSTEMVERIFYTYPE.SYSTEM_OWNER,
                        verifyKey: node.password,
                        config,
                    },
                    CHAIN_API_PATH.SET_SYSTEM_CONFIG,
                    gensisBlockSignature
                )
                return result
            } catch (e) {
                return {
                    success: false,
                    hostname: node.hostname,
                    port: node.port,
                    message: `connect error:hostname ${node.hostname} ${format(e)}`,
                }
            }
        }
        const promiseArr = []
        for (const node of nodes) {
            promiseArr.push(func(node))
        }
        const results = await Promise.all(promiseArr)
        const respData = baseUtil.calcResult(results, '修改配置')
        this.__logOpHelper.logOp(ctx, '修改配置', respData, `config:${format(config)}`)
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, respData)
    }
}
