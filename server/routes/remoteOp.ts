import {
    CHAIN_API_PATH,
    SYSTEMVERIFYTYPE,
    HTTP_STATUS_CODE,
    RESPONSE_CODE,
    ADD_NODE_STATUS,
    NODE_LIST_TYPE,
    ROLE,
    TASK_STATUS,
    TASK_TYPE,
    TASK_GROUP_STATUS,
} from "../common";
import { wrapResult } from "../helpers/wrapResult";
import { Injectable } from "@bfchain/util";
import { LogOpHelper } from "../helpers/logOpHelper";
import { CustomError, BadRequestError } from "../helpers/moduleError/customError";
import { baseUtil } from "../helpers/utils";
import { NodeManageApi } from "../helpers/remote/nodeManageApi";
import { NodeDB } from "../db/nodeDB";
import { GensisBlockInfoDB } from "../db/gensisBlockInfoDB";
import { NodeIdentityDB } from "../db/nodeIdentityDB";
import { ScheduledTaskDB } from "../db/scheduledTaskDB";
import { OperationalHelper } from "../helpers/operationalHelper";
import { logger } from "../logger";
import { CheckRule } from "../middleware/checkArgs/CheckModel";
import { SetApiTag } from "../helpers/apiTagHelper";
import { format } from "util";
import { TaskManager } from "../helpers/task/taskManager";
import { UserDB } from "../db/userDB";
import { ScheduledTaskRecordDB } from "../db/scheduledTaskRecordDB";
import { NodeProfitDB } from "../db/nodeProfitDB";
import { NodeTotalProfitDB } from "../db/nodeTotalProfitDB";

@Injectable()
export class RemoteOp {
    constructor(
        private __logOpHelper: LogOpHelper,
        private __nodeManageApi: NodeManageApi,
        private __nodeDB: NodeDB,
        private __gensisBlockInfoDB: GensisBlockInfoDB,
        private __nodeIdentityDB: NodeIdentityDB,
        private __checkRule: CheckRule,
        private __operationalHelper: OperationalHelper,
        private __scheduledTaskDB: ScheduledTaskDB,
        private __scheduledTaskRecordDB: ScheduledTaskRecordDB,
        private __userDB: UserDB,
        private __taskManager: TaskManager,
        private __nodeProfitDB: NodeProfitDB,
        private __nodeTotalProfitDB: NodeTotalProfitDB
    ) {}
    /**
     * 批量新增节点信息
     */
    @SetApiTag("ADD_NODE_BATCH")
    async addNodeInfoBatch(ctx: KoaContext<"ADD_NODE_BATCH">) {
        try {
            const { uid } = ctx.userInfo!;
            let { gensisBlockSignature, nodes } = ctx.request.body;
            let resultStr = "";
            resultStr += `${gensisBlockSignature}: \n`;
            if (!this.__operationalHelper.isCanOperateChain(ctx.userInfo!, gensisBlockSignature))
                throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION);
            //链存在否
            const gensisBlockInfo = await this.__gensisBlockInfoDB.isChainExist(gensisBlockSignature);
            if (!gensisBlockInfo) throw new BadRequestError(ctx, RESPONSE_CODE.CHAIN_NOT_EXIST);
            const promiseArr = [];
            const func = async (node: { name?: string; host: string; password: string }) => {
                const { name, host, password } = node || {};
                const { hostname, port } = baseUtil.parseHost(host);
                let result: { type: ADD_NODE_STATUS; host: string; code?: RESPONSE_CODE; _id?: string } = {
                    type: ADD_NODE_STATUS.ADD_NODE_SUCCESS,
                    host: node ? node.host : "",
                };
                try {
                    await this.__checkRule.object(node);
                    await this.__checkRule.host(host).catch((e) => {
                        throw new CustomError(RESPONSE_CODE.UNQUALIFIED_NODE_HOST);
                    });
                    if (name) {
                        //名称可选
                        await this.__checkRule.stringOfLength2_16(name).catch((e) => {
                            throw new CustomError(RESPONSE_CODE.UNQUALIFIED_NODE_NAME);
                        });
                    }
                    await this.__checkRule.nodePassword(password).catch((e) => {
                        throw new CustomError(RESPONSE_CODE.UNQUALIFIED_NODE_PASSWORD);
                    });
                    //节点名重复了吗
                    if (name) {
                        const nameInfo = await this.__nodeDB.getOneData({ name, gensisBlockSignature }, {}, { gensisBlockSignature: 1, _id: 0 });
                        if (nameInfo) throw new CustomError(RESPONSE_CODE.NODE_NAME_ALREADY_EXIST);
                    }
                    //hostname是否已有记录
                    const hostnameInfo = await this.__nodeDB.getOneData({ hostname, gensisBlockSignature }, {}, { gensisBlockSignature: 1, _id: 0 });
                    if (hostnameInfo) throw new CustomError(RESPONSE_CODE.NODE_HOSTNAME_ALREADY_EXIST);
                    const nodeInsertInfo = new this.__nodeDB.model({ creator: uid, name, hostname, password, gensisBlockSignature, port });
                    const insertResult = await nodeInsertInfo.save();
                    result._id = insertResult._id;
                } catch (e) {
                    logger.error(`host:${host} e:`, e.message || e);
                    //添加节点失败
                    result.type = ADD_NODE_STATUS.ADD_NODE_FAIL;
                    result.code = e instanceof CustomError ? e.code : RESPONSE_CODE.ERROR;
                    return result;
                }
                return result;
            };
            const alreadySetNodeSet = new Set();
            const nodeNameSet = new Set();
            for (let node of nodes) {
                resultStr += `${node.host}\n`;
                if (node && node.host) {
                    if (alreadySetNodeSet.has(node.host)) continue;
                    else {
                        alreadySetNodeSet.add(node.host);
                        if (nodeNameSet.has(node.name)) throw new CustomError(RESPONSE_CODE.NODE_NAME_ALREADY_EXIST);
                        if (node.name) nodeNameSet.add(node.name);
                        promiseArr.push(func(node));
                    }
                }
            }
            const resData: { [key: string]: { host: string; code?: RESPONSE_CODE; _id?: string }[] } = {};
            const results = await Promise.all(promiseArr);
            for (let result of results) {
                if (!resData[result.type]) resData[result.type] = [];
                let obj: { host: string; code?: RESPONSE_CODE; _id?: string } = { host: result.host };
                if (result.code) obj.code = result.code;
                if (result._id) obj._id = result._id;
                resData[result.type].push(obj);
            }
            ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, resData);
            this.__logOpHelper.logOp(ctx, `批量新增节点信息操作成功: \n${resultStr}`);
        } catch (err) {
            this.__logOpHelper.logOp(ctx, `批量新增节点信息操作失败: ${err.message}`);
            throw err;
        }
    }

    /**
     * 批量添加身份
     */
    @SetApiTag("ADD_IDENTITY_BATCH")
    async addIdentityBatch(ctx: KoaContext<"ADD_IDENTITY_BATCH">) {
        try {
            const { uid } = ctx.userInfo!;
            let { gensisBlockSignature, identityDatas } = ctx.request.body;
            let resultStr = "";
            resultStr += `${gensisBlockSignature}: \n`;
            if (!this.__operationalHelper.isCanOperateChain(ctx.userInfo!, gensisBlockSignature))
                throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION);
            const insertInfos = [];
            const addresses = Object.keys(identityDatas);
            const resp: { successInfos: { address: string }[]; failInfos: { address: string; code: RESPONSE_CODE }[] } = {
                successInfos: [],
                failInfos: [],
            };
            //剔除已有的记录
            const alreadyExistAddressInfos = await this.__nodeIdentityDB.model
                .find({ creator: uid, gensisBlockSignature, address: { $in: addresses } }, { _id: 0, address: 1 })
                .lean();
            const alreadyExistAddresses = [];
            for (const alreadyExistAddressInfo of alreadyExistAddressInfos) {
                alreadyExistAddresses.push(alreadyExistAddressInfo.address);
                resp.failInfos.push({ address: alreadyExistAddressInfo.address, code: RESPONSE_CODE.IDENTITY_ALREADY_EXIST });
            }
            for (const address in identityDatas) {
                if (alreadyExistAddresses.includes(address)) continue;
                resultStr += `${address}\n`;
                const { encryptedSecret, encryptedSecondSecret } = identityDatas[address];
                const insertInfo: BFChainGodEyes.NodeIdentity = {
                    address,
                    creator: uid,
                    gensisBlockSignature,
                    encryptedSecret,
                    encryptedSecondSecret,
                };
                insertInfos.push(insertInfo);
                resp.successInfos.push({ address });
            }
            await this.__nodeIdentityDB.model.insertMany(insertInfos, { ordered: false });
            ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, resp);
            this.__logOpHelper.logOp(ctx, `批量添加身份操作成功: \n${resultStr}`);
        } catch (err) {
            this.__logOpHelper.logOp(ctx, `批量添加身份操作失败: ${err.message}`);
            throw err;
        }
    }

    /**
     * 删除身份
     */
    @SetApiTag("DELETE_IDENTITY_BATCH")
    async delIdentityBatch(ctx: KoaContext<"DELETE_IDENTITY_BATCH">) {
        try {
            const { ids, gensisBlockSignature } = ctx.request.body;
            if (!this.__operationalHelper.isCanOperateChain(ctx.userInfo!, gensisBlockSignature))
                throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION);
            await this.__nodeIdentityDB.model.deleteMany({ _id: { $in: ids }, gensisBlockSignature });
            ctx.body = wrapResult(RESPONSE_CODE.NORMAL);
            this.__logOpHelper.logOp(ctx, `删除身份操作成功: \n${gensisBlockSignature}: \n${format(ids)}`);
        } catch (err) {
            this.__logOpHelper.logOp(ctx, `删除身份操作失败: ${err.message}`);
            throw err;
        }
    }

    /**
     * 获取身份
     */
    @SetApiTag("GET_IDENTITY_LIST")
    async getIdentitieList(ctx: KoaContext<"GET_IDENTITY_LIST">) {
        const { gensisBlockSignature, nodeIds } = ctx.request.body;
        if (!this.__operationalHelper.isCanOperateChain(ctx.userInfo!, gensisBlockSignature)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION);
        const query: { gensisBlockSignature: string; nodeId?: any } = { gensisBlockSignature };
        if (nodeIds && nodeIds.length) query["nodeId"] = { $in: nodeIds };
        const identities = await this.__nodeIdentityDB.model.find(query, {
            _id: 1,
            nodeId: 1,
            address: 1,
            createdAt: 1,
            updatedAt: 1,
            encryptedSecret: 1,
            encryptedSecondSecret: 1,
            creator: 1,
        });
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, identities);
    }

    /**
     * 绑定身份
     */
    @SetApiTag("BIND_IDENTITY_BATCH")
    async bindingIdentityBatch(ctx: KoaContext<"BIND_IDENTITY_BATCH">) {
        try {
            const { nodeIds, gensisBlockSignature } = ctx.request.body;
            if (!this.__operationalHelper.isCanOperateChain(ctx.userInfo!, gensisBlockSignature))
                throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION);
            const func = async (nodeId: string) => {
                const nodeInfo = await this.__nodeDB.model.findOne({ _id: nodeId }, { _id: 0, gensisBlockSignature: 1, password: 1, port: 1 });
                if (!nodeInfo) throw new BadRequestError(ctx, RESPONSE_CODE.NODE_NOT_EXIST);
                const identityInfos = await this.__nodeIdentityDB.model.find({ nodeId }, { _id: 1 }).lean();
                const identitiesId = [];
                for (let identityInfo of identityInfos) {
                    identitiesId.push(identityInfo._id);
                }
                const apiResult = await this.__operationalHelper.bindIdentity(nodeId, identitiesId);
                return baseUtil.calcResult(apiResult, "绑定身份");
            };
            const promiseArr = [];
            for (let nodeId of nodeIds) {
                promiseArr.push(func(nodeId));
            }
            const results = await Promise.all(promiseArr);
            const respData: BFChainGodEyes.ApiRetData = {
                successCount: 0,
                failCount: 0,
                successInfo: [],
                failInfo: [],
            };
            for (let result of results) {
                respData.failCount += result.failCount;
                respData.successCount += result.successCount;
                respData.failInfo.push(...result.failInfo);
                respData.successInfo.push(...result.successInfo);
            }
            const targetEmails = await this.__userDB.getEmailsByGensisBlockSignature(gensisBlockSignature);
            this.__logOpHelper.logOp(ctx, "绑定身份操作成功", targetEmails, respData);
            ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, respData);
        } catch (err) {
            this.__logOpHelper.logOp(ctx, `绑定身份操作失败: ${err.message}`);
            throw err;
        }
    }

    /**
     * 批量关闭节点
     */
    @SetApiTag("CLOSE_NODE_BATCH")
    async closeNodeBatch(ctx: KoaContext<"CLOSE_NODE_BATCH">) {
        try {
            const { data, gensisBlockSignature } = ctx.request.body;
            if (!this.__operationalHelper.isCanOperateChain(ctx.userInfo!, gensisBlockSignature))
                throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION);
            const promiseArr = [];
            const func = async (hostname: string, password: string): Promise<BFChainGodEyes.ApiReturnType> => {
                const nodeInfo = await this.__nodeDB.getOneData({ hostname, gensisBlockSignature }, {}, { _id: 0, hostname: 1, port: 1 });
                if (!nodeInfo)
                    return {
                        success: false,
                        hostname,
                        port: undefined,
                        message: `cannot find this node:hostname ${hostname}`,
                    };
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
                    );
                } catch (e) {
                    return {
                        success: false,
                        hostname,
                        port: nodeInfo.port,
                        message: `connect error:hostname ${hostname} ${format(e)}`,
                    };
                }
            };
            for (const hostname in data) {
                const password = data[hostname];
                promiseArr.push(func(hostname, password));
            }
            const results = await Promise.all(promiseArr);
            const respData = baseUtil.calcResult(results, "关闭节点");
            const targetEmails = await this.__userDB.getEmailsByGensisBlockSignature(gensisBlockSignature);
            this.__logOpHelper.logOp(ctx, "关闭节点操作成功", targetEmails, respData);
            ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, respData);
        } catch (err) {
            this.__logOpHelper.logOp(ctx, `关闭节点操作失败: ${err.message}`);
            throw err;
        }
    }

    /**
     * 批量重启节点
     */
    @SetApiTag("RESTART_NODE_BATCH")
    async restartNodeBatch(ctx: KoaContext<"RESTART_NODE_BATCH">) {
        try {
            const { data, gensisBlockSignature } = ctx.request.body;
            if (!this.__operationalHelper.isCanOperateChain(ctx.userInfo!, gensisBlockSignature))
                throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION);
            const promiseArr = [];
            const func = async (hostname: string, password: string): Promise<BFChainGodEyes.ApiReturnType> => {
                const nodeInfo = await this.__nodeDB.getOneData({ hostname, gensisBlockSignature }, {}, { _id: 0, hostname: 1, port: 1 });
                if (!nodeInfo) {
                    return {
                        success: false,
                        hostname,
                        port: undefined,
                        message: `cannot find this node:hostname ${hostname}`,
                    };
                }
                const port = nodeInfo.port;
                const upgradePort = nodeInfo.port + 4;
                try {
                    /**这里访问升级服务的重启 */
                    return await this.__nodeManageApi.request(
                        hostname,
                        port,
                        {
                            verifyType: SYSTEMVERIFYTYPE.SYSTEM_OWNER,
                            verifyKey: password,
                        },
                        CHAIN_API_PATH.UPGRADE_RESTART_NODE,
                        gensisBlockSignature,
                        upgradePort
                    );
                } catch (e) {
                    return {
                        success: false,
                        hostname,
                        port: upgradePort,
                        message: `connect error:hostname ${hostname} ${format(e)}`,
                    };
                }
            };
            for (const hostname in data) {
                const password = data[hostname];
                promiseArr.push(func(hostname, password));
            }
            const results = await Promise.all(promiseArr);
            const respData = baseUtil.calcResult(results, "重启节点");
            const targetEmails = await this.__userDB.getEmailsByGensisBlockSignature(gensisBlockSignature);
            this.__logOpHelper.logOp(ctx, "重启节点操作成功", targetEmails, respData);
            ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, respData);
        } catch (err) {
            this.__logOpHelper.logOp(ctx, `重启节点操作失败: ${err.message}`);
            throw err;
        }
    }
    /**
     * 批量更新升级服务
     */
    @SetApiTag("UPDATE_UPGRADE")
    async updateUpgradeBatch(ctx: KoaContext<"UPDATE_UPGRADE">) {
        try {
            const { data, gensisBlockSignature } = ctx.request.body;
            if (!this.__operationalHelper.isCanOperateChain(ctx.userInfo!, gensisBlockSignature))
                throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION);
            const promiseArr = [];
            const func = async (hostname: string, password: string): Promise<BFChainGodEyes.ApiReturnType> => {
                const nodeInfo = await this.__nodeDB.getOneData({ hostname, gensisBlockSignature }, {}, { _id: 0, hostname: 1, port: 1 });
                if (!nodeInfo)
                    return {
                        success: false,
                        hostname,
                        port: undefined,
                        message: `cannot find this node:hostname ${hostname}`,
                    };
                const port = nodeInfo.port;
                const upgradePort = nodeInfo.port + 4;
                try {
                    return await this.__nodeManageApi.request(
                        hostname,
                        port,
                        {
                            verifyType: SYSTEMVERIFYTYPE.SYSTEM_OWNER,
                            verifyKey: password,
                        },
                        CHAIN_API_PATH.UPGRADE_UPDATE,
                        gensisBlockSignature,
                        upgradePort
                    );
                } catch (e) {
                    return {
                        success: false,
                        hostname,
                        port: upgradePort,
                        message: `connect error:hostname ${hostname} ${format(e)}`,
                    };
                }
            };
            for (const hostname in data) {
                const password = data[hostname];
                promiseArr.push(func(hostname, password));
            }
            const results = await Promise.all(promiseArr);
            const respData = baseUtil.calcResult(results, "更新升级服务");
            console.log(respData);
            const targetEmails = await this.__userDB.getEmailsByGensisBlockSignature(gensisBlockSignature);
            this.__logOpHelper.logOp(ctx, "更新升级服务操作成功", targetEmails, respData);
            ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, respData);
        } catch (err) {
            this.__logOpHelper.logOp(ctx, `更新升级服务操作失败: ${err.message}`);
            throw err;
        }
    }
    /**
     * 批量获取升级服务版本号
     */
    @SetApiTag("GET_UPGRADE_VERSION")
    async getUpgradeVersionBatch(ctx: KoaContext<"GET_UPGRADE_VERSION">) {
        try {
            const { data, gensisBlockSignature } = ctx.request.body;
            if (!this.__operationalHelper.isCanOperateChain(ctx.userInfo!, gensisBlockSignature))
                throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION);
            const promiseArr = [];
            const func = async (hostname: string, password: string): Promise<BFChainGodEyes.ApiReturnType> => {
                const nodeInfo = await this.__nodeDB.getOneData({ hostname, gensisBlockSignature }, {}, { _id: 0, hostname: 1, port: 1 });
                if (!nodeInfo)
                    return {
                        success: false,
                        hostname,
                        port: undefined,
                        message: `cannot find this node:hostname ${hostname}`,
                    };
                const port = nodeInfo.port;
                const upgradePort = nodeInfo.port + 4;
                try {
                    return await this.__nodeManageApi.request(
                        hostname,
                        nodeInfo.port,
                        {
                            verifyType: SYSTEMVERIFYTYPE.SYSTEM_OWNER,
                            verifyKey: password,
                        },
                        CHAIN_API_PATH.UPGRADE_VERSION,
                        gensisBlockSignature,
                        upgradePort
                    );
                } catch (e) {
                    return {
                        success: false,
                        hostname,
                        port: nodeInfo.port,
                        message: `connect error:hostname ${hostname} ${format(e)}`,
                    };
                }
            };
            for (const hostname in data) {
                const password = data[hostname];
                promiseArr.push(func(hostname, password));
            }
            const results = await Promise.all(promiseArr);
            const respData = baseUtil.calcResult(results, "获取升级服务版本号");
            const targetEmails = await this.__userDB.getEmailsByGensisBlockSignature(gensisBlockSignature);
            ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, respData);
        } catch (err) {
            throw err;
        }
    }
    /**
     * 批量修改密码
     */
    @SetApiTag("CHANGE_NODE_PASSWORD_BATCH")
    async changePasswordBatch(ctx: KoaContext<"CHANGE_NODE_PASSWORD_BATCH">) {
        let word = "修改密码";
        try {
            const { data, gensisBlockSignature, onlyLocal } = ctx.request.body;
            if (!this.__operationalHelper.isCanOperateChain(ctx.userInfo!, gensisBlockSignature))
                throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION);
            const promiseArr = [];
            const func = async (
                nodeId: string,
                oldPassword: string,
                newPassword: string,
                newEncryptedPassword: string,
                accounts: {
                    [key: string]: {
                        key: string;
                        secondKey?: string;
                    };
                }
            ): Promise<BFChainGodEyes.ApiReturnType & { nodeId: string }> => {
                const nodeInfo = await this.__nodeDB.getOneData({ _id: nodeId }, {}, { _id: 0, hostname: 1, password: 1, port: 1 });
                if (!nodeInfo)
                    return {
                        success: false,
                        hostname: "",
                        port: undefined,
                        message: `cannot find this node:nodeId ${nodeId}`,
                        nodeId,
                    };
                const { hostname } = nodeInfo;
                if (!onlyLocal && oldPassword === newPassword)
                    return {
                        success: false,
                        hostname,
                        port: nodeInfo.port,
                        message: `same oldPassword and newPassword:nodeId ${nodeId}`,
                        nodeId,
                    };
                try {
                    let result: BFChainGodEyes.ApiReturnType & { nodeId: string } = {
                        success: true,
                        hostname,
                        port: nodeInfo.port,
                        message: `success`,
                        nodeId,
                    };
                    if (onlyLocal === true) {
                        word = "校验密码";
                        const apiResult = await this.__nodeManageApi.request(
                            hostname,
                            nodeInfo.port,
                            {
                                systemKey: newPassword,
                            },
                            CHAIN_API_PATH.VERIFY_SYSTEM_KEY,
                            gensisBlockSignature
                        );
                        result = Object.assign(apiResult, { nodeId });
                    } else {
                        const apiResult = await this.__nodeManageApi.request(
                            hostname,
                            nodeInfo.port,
                            {
                                systemKeyOld: oldPassword,
                                systemKeyNew: newEncryptedPassword,
                                newKeyDecryptEnable: true,
                            },
                            CHAIN_API_PATH.SET_SYSTEM_KEY,
                            gensisBlockSignature
                        );
                        result = Object.assign(apiResult, { nodeId });
                    }
                    if (result && result.success) {
                        await this.__nodeDB.model.updateOne({ _id: nodeId, gensisBlockSignature }, { $set: { password: newPassword } });
                        //只有远程节点修改成功才更新身份的密钥
                        const subFunc = async (
                            address: string,
                            secret: {
                                key: string;
                                secondKey?: string;
                            }
                        ) => {
                            await this.__nodeIdentityDB.model.updateOne(
                                { address, nodeId, gensisBlockSignature },
                                { $set: { key: secret.key, secondKey: secret.secondKey, nodePassword: newPassword } }
                            );
                        };
                        const subPromiseArr = [];
                        for (let address in accounts) {
                            subPromiseArr.push(subFunc(address, accounts[address]));
                        }
                        await Promise.all(subPromiseArr);
                    }
                    return result;
                } catch (e) {
                    return {
                        success: false,
                        hostname,
                        port: nodeInfo.port,
                        message: `connect error:nodeId ${nodeId} ${format(e)}`,
                        nodeId,
                    };
                }
            };
            for (let nodeId in data) {
                const passwordData = data[nodeId];
                promiseArr.push(func(nodeId, passwordData.oldPassword, passwordData.newPassword, passwordData.newEncryptedPassword, passwordData.accounts));
            }
            const results = await Promise.all(promiseArr);
            const respData = baseUtil.calcResult(results, `${word}`);
            if (!onlyLocal) {
                const targetEmails = await this.__userDB.getEmailsByGensisBlockSignature(gensisBlockSignature);
                this.__logOpHelper.logOp(ctx, `${word}`, targetEmails, respData);
            }
            ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, respData);
            this.__logOpHelper.logOp(ctx, `批量${word}操作成功`);
        } catch (err) {
            this.__logOpHelper.logOp(ctx, `批量${word}操作失败: ${err.message}`);
            throw err;
        }
    }

    /**
     * 获取身份加密后的密钥
     */
    @SetApiTag("GET_IDENTITY_KEY_BATCH")
    async getIdentityKeys(ctx: KoaContext<"GET_IDENTITY_KEY_BATCH">) {
        const { nodeIds, gensisBlockSignature } = ctx.request.body;
        const { uid, role } = ctx.userInfo!;
        if (!this.__operationalHelper.isCanOperateChain(ctx.userInfo!, gensisBlockSignature)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION);
        const respData: { [nodeId: string]: { address: string; key?: string; secondKey?: string }[] } = {};
        const func = async (nodeId: string) => {
            const nodeInfo = await this.__nodeDB.getOneData({ _id: nodeId, gensisBlockSignature }, {}, { _id: 0, gensisBlockSignature: 1 });
            if (!nodeInfo) throw new BadRequestError(ctx, RESPONSE_CODE.NODE_NOT_EXIST, nodeId);
            const identities = await this.__nodeIdentityDB.model
                .find({ nodeId, creator: uid, gensisBlockSignature }, { _id: 0, address: 1, key: 1, secondKey: 1 })
                .lean();
            respData[nodeId] = identities || [];
        };
        const promiseArr = [];
        for (let nodeId of nodeIds) {
            promiseArr.push(func(nodeId));
        }
        await Promise.all(promiseArr);
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, respData);
    }

    /**
     * 修改身份密钥
     */
    @SetApiTag("SET_IDENTITY_KEY_BATCH")
    async setIdentityKeysAndNodePassword(ctx: KoaContext<"SET_IDENTITY_KEY_BATCH">) {
        try {
            const { nodeId, gensisBlockSignature, accounts, newPassword } = ctx.request.body;
            const { uid, role } = ctx.userInfo!;
            if (!this.__operationalHelper.isCanOperateChain(ctx.userInfo!, gensisBlockSignature))
                throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION);
            const nodeInfo = await this.__nodeDB.getOneData(
                { _id: nodeId, gensisBlockSignature },
                {},
                { _id: 0, gensisBlockSignature: 1, password: 1, port: 1 }
            );
            if (!nodeInfo) throw new BadRequestError(ctx, RESPONSE_CODE.NODE_NOT_EXIST);
            const func = async (
                address: string,
                secret: {
                    key: string;
                    secondKey?: string;
                }
            ) => {
                await this.__nodeIdentityDB.model.updateOne(
                    { creator: uid, address, nodeId, gensisBlockSignature },
                    { $set: { key: secret.key, secondKey: secret.secondKey, nodePassword: newPassword } }
                );
            };
            const promiseArr = [];
            for (let address in accounts) {
                promiseArr.push(func(address, accounts[address]));
            }
            await Promise.all(promiseArr);
            await this.__nodeDB.model.updateOne({ _id: nodeId, gensisBlockSignature }, { $set: { password: newPassword } });
            ctx.body = wrapResult(RESPONSE_CODE.NORMAL);
            this.__logOpHelper.logOp(ctx, `修改身份密钥操作成功`);
        } catch (err) {
            this.__logOpHelper.logOp(ctx, `修改身份密钥操作失败: ${err.message}`);
            throw err;
        }
    }

    /**
     * 批量删除节点
     */
    @SetApiTag("DEL_NODE_BATCH")
    async delNodeBatch(ctx: KoaContext<"DEL_NODE_BATCH">) {
        try {
            const { nodeIds, gensisBlockSignature } = ctx.request.body;
            const { uid, role } = ctx.userInfo!;
            if (!this.__operationalHelper.isCanOperateChain(ctx.userInfo!, gensisBlockSignature))
                throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION);
            const nodes = await this.__nodeDB.model.find({ _id: { $in: nodeIds }, gensisBlockSignature }, { _id: 0, creator: 1, hostname: 1 });
            let resultStr = `${gensisBlockSignature}: `;
            for (let node of nodes) {
                resultStr += `${node.hostname}\n `;
                if (role !== ROLE.SUPER_ADMIN && node.creator !== uid)
                    throw new BadRequestError(ctx, RESPONSE_CODE.PERMISSION_DENIED, `hostname: ${node.hostname}`);
            }
            await this.__operationalHelper.deleteNodeBatch(nodeIds, gensisBlockSignature);
            const respData: BFChainGodEyes.ApiRetData = {
                successCount: nodeIds.length,
                failCount: 0,
                successInfo: nodeIds,
                failInfo: [],
            };
            const targetEmails = await this.__userDB.getEmailsByGensisBlockSignature(gensisBlockSignature);
            this.__logOpHelper.logOp(ctx, "删除节点", targetEmails, respData);
            ctx.body = wrapResult(RESPONSE_CODE.NORMAL);
            this.__logOpHelper.logOp(ctx, `批量删除节点操作成功: \n${resultStr}`);
        } catch (err) {
            this.__logOpHelper.logOp(ctx, `批量删除节点操作失败: ${err.message}`);
            throw err;
        }
    }

    @SetApiTag("GET_NODE_INFO")
    async getNodeInfo(ctx: KoaContext<"GET_NODE_INFO">) {
        const { name, hostname, gensisBlockSignature } = ctx.request.query;
        if (!this.__operationalHelper.isCanOperateChain(ctx.userInfo!, gensisBlockSignature)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION);
        if (!name && !hostname) throw new BadRequestError(ctx, RESPONSE_CODE.CONDITION_IS_EMPTY);
        const query: {
            name?: any;
            hostname?: string;
            gensisBlockSignature: string;
        } = { gensisBlockSignature };
        if (name) query["name"] = { $regex: new RegExp(`${name}`) };
        else query["hostname"] = hostname;
        const result = await this.__nodeDB.model.findOne(query, { password: 0 }).lean();
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, result);
    }

    /**
     * 获取节点列表
     */
    @SetApiTag("GET_NODE_LIST")
    async getNodeList(ctx: KoaContext<"GET_NODE_LIST">) {
        const { gensisBlockSignature } = ctx.request.query;
        // const { uid } = ctx.userInfo!
        if (!this.__operationalHelper.isCanOperateChain(ctx.userInfo!, gensisBlockSignature)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION);
        const nodes = await this.__nodeDB.model.find(
            { gensisBlockSignature }
            // { _id: 0, updatedAt: 1, createdAt: 1, creator: 1, hostname: 1, port: 1, gensisBlockSignature: 1, password: 1, name: 1 }
        );
        const func = async (node: BFChainGodEyesMongoModel.NodeInfoMongoModel) => {
            let result = {
                _id: node._id,
                type: NODE_LIST_TYPE.HAVE_NOT_IDENTITY,
                hostname: node ? node.hostname : "",
                port: node.port,
                createdAt: (node as any).createdAt,
                updatedAt: (node as any).updatedAt,
                name: node.name,
                password: node.password,
                creator: node.creator,
            };
            const haveData = await this.__nodeIdentityDB.getOneData(
                { hostname: node.hostname, gensisBlockSignature, nodePassword: node.password },
                {},
                { _id: 0, hostname: 1 }
            );
            if (haveData) {
                result.type = NODE_LIST_TYPE.HAVE_IDENTITY;
                return result;
            } else {
                result.type = NODE_LIST_TYPE.HAVE_NOT_IDENTITY;
                return result;
            }
        };
        const promiseArr = [];
        for (let node of nodes) {
            promiseArr.push(func(node));
        }
        const resData: { [key: string]: { hostname: string; port: number; createdAt: Date; updatedAt: Date }[] } = {};
        const results = await Promise.all(promiseArr);
        for (let result of results) {
            if (!resData[result.type]) resData[result.type] = [];
            let obj = {
                _id: result._id,
                hostname: result.hostname,
                port: result.port,
                createdAt: result.createdAt,
                updatedAt: result.updatedAt,
                name: result.name,
                password: result.password,
                creator: result.creator,
            };
            resData[result.type].push(obj);
        }
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, resData);
    }

    /**
     * 代理請求節點
     */
    @SetApiTag("PROXY_NODE")
    async proxy(ctx: KoaContext<"PROXY_NODE">) {
        const { hostname, port, data, apiPath, gensisBlockSignature } = ctx.request.body;
        if (!this.__operationalHelper.isCanOperateChain(ctx.userInfo!, gensisBlockSignature)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION);
        const nodeInfo = await this.__nodeDB.getOneData({ hostname, gensisBlockSignature }, {}, { _id: 0, gensisBlockSignature: 1, password: 1, port: 1 });
        if (!nodeInfo) throw new BadRequestError(ctx, RESPONSE_CODE.NODE_NOT_EXIST);
        if (data.hasOwnProperty("verifyKey") && !data["verifyKey"]) {
            data.verifyKey = nodeInfo.password;
        } else if (data.hasOwnProperty("systemKey") && !data["systemKey"]) {
            data.systemKey = nodeInfo.password;
        }
        const result = await this.__nodeManageApi.request(hostname, port || nodeInfo.port, data, apiPath, gensisBlockSignature);
        // if (apiPath === CHAIN_API_PATH.SET_SYSTEM_CONFIG) {
        //     const respData = baseUtil.calcResult([result], '修改配置')
        //     this.__logOpHelper.logOp(ctx, '修改配置', respData)
        // }
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, result);
    }

    /**批量配置节点 */
    @SetApiTag("SET_NODE_CONFIG_BATCH")
    async setNodeConfigBatch(ctx: KoaContext<"SET_NODE_CONFIG_BATCH">) {
        try {
            const { hostnames, gensisBlockSignature, config } = ctx.request.body;
            if (!this.__operationalHelper.isCanOperateChain(ctx.userInfo!, gensisBlockSignature))
                throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION);
            const nodes = await this.__nodeDB.model.find({ hostname: { $in: hostnames }, gensisBlockSignature }, { _id: 0, port: 1, hostname: 1, password: 1 });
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
                    );
                    return result;
                } catch (e) {
                    return {
                        success: false,
                        hostname: node.hostname,
                        port: node.port,
                        message: `connect error:hostname ${node.hostname} ${format(e)}`,
                    };
                }
            };
            const promiseArr = [];
            for (const node of nodes) {
                promiseArr.push(func(node));
            }
            const results = await Promise.all(promiseArr);
            const respData = baseUtil.calcResult(results, "修改配置");
            const targetEmails = await this.__userDB.getEmailsByGensisBlockSignature(gensisBlockSignature);
            this.__logOpHelper.logOp(ctx, "批量配置节点操作成功", targetEmails, respData, `config:${format(config)}`);
            ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, respData);
        } catch (err) {
            this.__logOpHelper.logOp(ctx, `批量配置节点操作失败: ${err.message}`);
            throw err;
        }
    }

    /**添加计划任务 */
    @SetApiTag("ADD_SCHEDULED_TASK")
    async addTask(ctx: KoaContext<"ADD_SCHEDULED_TASK">) {
        try {
            const { name, data, time, height, nodeIds, gensisBlockSignature, type } = ctx.request.body;
            if (!this.__operationalHelper.isCanOperateChain(ctx.userInfo!, gensisBlockSignature))
                throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION);
            const nodeList = await this.__nodeDB.model.find({ _id: { $in: nodeIds } }, { _id: 1, name: 1, hostname: 1 }).lean();
            const groupId = baseUtil.uuidv1();
            await this.__taskManager.creatTaskTemple({ name, execOn: { time: new Date(time), height }, args: data, type, groupId, gensisBlockSignature });
            let resultStr = "";
            for (const node of nodeList) {
                resultStr += `${node.hostname},`;
                await this.__taskManager.creatTask(
                    {
                        nodeHostname: node.hostname,
                        nodeName: node.name,
                        nodeId: node._id,
                    },
                    groupId
                );
            }
            resultStr += format(data);
            ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, groupId);
            this.__logOpHelper.logOp(ctx, `添加计划任务操作成功: \n${resultStr}`);
        } catch (err) {
            this.__logOpHelper.logOp(ctx, `添加计划任务操作失败: ${err.message}`);
            throw err;
        }
    }

    /**编辑计划任务 */
    @SetApiTag("EDIT_SCHEDULED_TASK")
    async setTask(ctx: KoaContext<"EDIT_SCHEDULED_TASK">) {
        try {
            let resultStr = "";
            const { name, data, time, height, nodeIds, gensisBlockSignature, groupId } = ctx.request.body;
            if (!this.__operationalHelper.isCanOperateChain(ctx.userInfo!, gensisBlockSignature))
                throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION);
            const tasks = await this.__scheduledTaskRecordDB.model.find({ groupId }, { _id: 0, nodeId: 1 }).lean();
            const alreadyExistTasks: string[] = [];
            for (const task of tasks) {
                alreadyExistTasks.push(task.nodeId);
            }
            const insertNodeIds = nodeIds.filter((x: string) => !alreadyExistTasks.includes(x));
            const removeNodeIds = alreadyExistTasks.filter((x) => !nodeIds.includes(x));
            await this.__taskManager.setTaskByGroupId(groupId, { name, args: data, insertNodeIds, removeNodeIds, execOn: { height, time: new Date(time) } });
            ctx.body = wrapResult(RESPONSE_CODE.NORMAL);
            resultStr += `${name}\n${format(data)}`;
            this.__logOpHelper.logOp(ctx, `编辑计划任务操作成功: \n${resultStr}`);
        } catch (err) {
            this.__logOpHelper.logOp(ctx, `编辑计划任务操作失败: ${err.message}`);
            throw err;
        }
    }

    /**终止或删除计划任务 */
    @SetApiTag("STOP_SCHEDULED_TASK")
    async stopTask(ctx: KoaContext<"STOP_SCHEDULED_TASK">) {
        try {
            const { gensisBlockSignature, groupId } = ctx.request.body;
            if (!this.__operationalHelper.isCanOperateChain(ctx.userInfo!, gensisBlockSignature))
                throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION);
            await this.__taskManager.deleteOrStopByGroupId(groupId);
            ctx.body = wrapResult(RESPONSE_CODE.NORMAL);
            this.__logOpHelper.logOp(ctx, `终止计划任务操作成功: ${groupId}`);
        } catch (err) {
            this.__logOpHelper.logOp(ctx, `终止计划任务操作失败: ${err.message}`);
            throw err;
        }
    }

    @SetApiTag("GET_SCHEDULED_TASK_LIST")
    async getTaskGroupList(ctx: KoaContext<"GET_SCHEDULED_TASK_LIST">) {
        let { gensisBlockSignature, limit, offset } = ctx.request.query;
        const results: {
            type: TASK_TYPE;
            execOn: {
                height: number;
                time: Date;
            };
            name: string;
            finishCount: number;
            totalCount: number;
            groupId: string;
            status: TASK_GROUP_STATUS;
        }[] = [];
        limit = (Number.isInteger(limit as any) ? limit : 20) as number;
        offset = (Number.isInteger(offset as any) ? offset : 0) as number;
        if (!this.__operationalHelper.isCanOperateChain(ctx.userInfo!, gensisBlockSignature)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION);
        const taskTempleInfos = await this.__scheduledTaskDB.model.find({}).sort({ createdAt: -1 }).limit(limit).skip(offset).lean();
        for (const taskTemple of taskTempleInfos) {
            const { type, execOn, name, groupId } = taskTemple;
            const { finishCount, totalCount, status } = await this.__scheduledTaskRecordDB.getGroupStatusByGroupId(groupId);
            results.push({
                type,
                execOn,
                name,
                groupId,
                finishCount,
                totalCount,
                status,
            });
        }
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, results);
    }

    @SetApiTag("GET_SCHEDULED_TASK_TEMPLE")
    async getTaskTemple(ctx: KoaContext<"GET_SCHEDULED_TASK_TEMPLE">) {
        let { gensisBlockSignature, groupId } = ctx.request.query;
        if (!this.__operationalHelper.isCanOperateChain(ctx.userInfo!, gensisBlockSignature)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION);
        const taskTemple = await this.__scheduledTaskDB.model.findOne({ groupId }, { _id: 0 }).lean();
        if (!taskTemple) throw new CustomError(RESPONSE_CODE.TASK_TEMPLE_NOT_EXIST);
        const nodes = await this.__scheduledTaskRecordDB.getNodeIdsByGroupId(groupId);
        const { finishCount, totalCount, status } = await this.__scheduledTaskRecordDB.getGroupStatusByGroupId(groupId);
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, Object.assign(taskTemple, { nodes, status, finishCount, totalCount }));
    }

    @SetApiTag("GET_SCHEDULED_TASK_RECORD")
    async getTaskGroupRecord(ctx: KoaContext<"GET_SCHEDULED_TASK_RECORD">) {
        let { gensisBlockSignature, limit, offset, groupId } = ctx.request.query;
        limit = (Number.isInteger(limit as any) ? limit : 20) as number;
        offset = (Number.isInteger(offset as any) ? offset : 0) as number;
        if (!this.__operationalHelper.isCanOperateChain(ctx.userInfo!, gensisBlockSignature)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION);
        const taskRecords = await this.__scheduledTaskRecordDB.model.find({ groupId }, { _id: 0, createdAt: 0 }).limit(limit).skip(offset).lean();
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, taskRecords);
    }

    /**
     * 获取总收益情况
     * @param gensisBlockSignature 链
     */
    @SetApiTag("GET_TOTAL_PROFITS")
    async getTotalProfits(ctx: KoaContext<"GET_TOTAL_PROFITS">) {
        let { gensisBlockSignature } = ctx.request.query;
        if (!this.__operationalHelper.isCanOperateChain(ctx.userInfo!, gensisBlockSignature)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION);
        //判断是否有搜索条件获取节点列表
        const query = { gensisBlockSignature };
        const results = await this.__nodeTotalProfitDB.model.findOne(query, { _id: 0, profit: 1 }).lean();
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, results);
    }

    /**
     * 获取所有节点总收益情况
     * @param keyword 搜索条件ip或名称
     * @param timestamp 时间戳
     */
    @SetApiTag("GET_PROFITS_LIST")
    async getProfitsList(ctx: KoaContext<"GET_PROFITS_LIST">) {
        let { gensisBlockSignature, keyword, timestamp } = ctx.request.query;
        if (!this.__operationalHelper.isCanOperateChain(ctx.userInfo!, gensisBlockSignature)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION);
        const queryProfit: { gensisBlockSignature: string; hostname?: { $in?: string[] | undefined }; profitTime?: { $gte: Date } } = { gensisBlockSignature };
        //判断是否有搜索条件获取节点列表
        const query: { gensisBlockSignature: string; $or?: object[] } = { gensisBlockSignature };
        if (keyword) {
            const keywordReg = new RegExp(keyword, "i");
            query["$or"] = [{ name: { $regex: keywordReg } }, { hostname: { $regex: keywordReg } }];
            const nodesList = await this.__nodeDB.model.find(query, { _id: 0, hostname: 1 }).lean();
            let nodeArr: string[] = [];
            if (nodesList) {
                for (const node of nodesList) {
                    nodeArr.push(node["hostname"]);
                }
            }
            queryProfit["hostname"] = { $in: nodeArr };
        }
        if (timestamp) {
            const times: Date = new Date(timestamp);
            queryProfit["profitTime"] = { $gte: times };
        }
        const results = await this.__nodeProfitDB.model.find(queryProfit, { _id: 0, profitTime: 1, profit: 1 }).sort({ profitTime: 1 }).lean();
        let newResults: { profit: string; profitTime: Date }[] = [];
        let profitTimeString: string = "";
        //同一天收益相加合并
        if (results) {
            for (const result of results) {
                const profitTime: string = result.profitTime.toString();
                if (newResults.length > 0) {
                    if (profitTimeString === profitTime) {
                        newResults[newResults.length - 1].profit = (BigInt(newResults[newResults.length - 1].profit) + BigInt(result.profit)).toString();
                    } else {
                        profitTimeString = profitTime;
                        newResults.push(result);
                    }
                } else {
                    profitTimeString = profitTime;
                    newResults.push(result);
                }
            }
        }
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, newResults);
    }

    /**
     * 获取单节点总收益情况
     * @param keyword 搜索条件ip或名称
     * @param timestamp 时间戳
     */
    @SetApiTag("GET_NODE_PROFITS_LIST")
    async getNodeProfitsList(ctx: KoaContext<"GET_NODE_PROFITS_LIST">) {
        let { gensisBlockSignature, keyword, timestamp, limit, offset } = ctx.request.query;
        if (!this.__operationalHelper.isCanOperateChain(ctx.userInfo!, gensisBlockSignature)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION);
        limit = (Number.isInteger(limit as any) ? limit : 20) as number;
        offset = (Number.isInteger(offset as any) ? offset : 0) as number;

        //判断是否有搜索条件获取节点列表
        const query: { gensisBlockSignature: string; $or?: object[] } = { gensisBlockSignature };
        if (keyword) {
            const keywordReg = new RegExp(keyword, "i");
            query["$or"] = [{ name: { $regex: keywordReg } }, { hostname: { $regex: keywordReg } }];
        }
        let nodesList: { hostname: string; profit: string }[] = await this.__nodeDB.model
            .find(query, { _id: 0, name: 1, hostname: 1, port: 1 })
            .limit(limit)
            .skip(offset)
            .lean();

        if (nodesList) {
            const queryProfit: { gensisBlockSignature: string; hostname?: string | undefined; profitTime?: { $gte: Date } } = { gensisBlockSignature };
            if (timestamp) {
                const times: Date = new Date(timestamp);
                queryProfit["profitTime"] = { $gte: times };
            }
            for (const i in nodesList) {
                let totalProfit = BigInt(0);
                queryProfit["hostname"] = nodesList[i].hostname;
                const results = await this.__nodeProfitDB.model.find(queryProfit, { _id: 0, profitTime: 1, profit: 1 }).lean();
                if (results) {
                    for (const result of results) {
                        totalProfit += BigInt(result.profit);
                    }
                }
                nodesList[i].profit = totalProfit.toString();
            }
        }

        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, nodesList);
    }
}
