import { STATUS_CODE, API_PATH, SYSTEMVERIFYTYPE } from "../common";
import { wrapResult } from "../helpers/wrapResult";
import { Injectable, bindThis } from "@bfchain/util";
import { LogOpHelper } from "../helpers/logOpHelper";
import { configHelper } from "../helpers/config/configHelper";
import { utils } from "../helpers/utils";
import { cryptoUtil } from "../helpers";
import * as crypto from "crypto";
import * as fs from "fs";
import { baseUtil } from "../helpers/baseUtil";
import { WsManager } from "../helpers/remote/wsManager";
import { coreHelper } from "../helpers/coreFactory";
import cloneDeep from "lodash.clonedeep";

const baseConfig = configHelper.baseConfig;

@Injectable()
export class RemoteOp {
    constructor(private __logOpHelper: LogOpHelper, private __wsMgr: WsManager) {}

    /**
     * 身份绑定
     */
    @bindThis
    async bindingAccount(ctx: KoaContext) {
        const promises = [];
        const delegateConf = configHelper.delegateConf;
        for (const ip in delegateConf) {
            const _bindingAccount = async (): Promise<BFChainGodEyes.ApiReturnType[]> => {
                try {
                    const socket = await this.__wsMgr.getSocket(ip);
                    let results: BFChainGodEyes.ApiReturnType[] = [];
                    let apiPathSetSytemDelegate = API_PATH.SET_SYSTEM_DELEGATE_MULTI;
                    if (!baseConfig.allowMultiDelegate) {
                        apiPathSetSytemDelegate = API_PATH.BINDING_ACCOUNT;
                    }

                    for (const delegateSecret of delegateConf[ip]) {
                        const cryptoSecret = cryptoUtil.aes256Encrypt(
                            delegateSecret,
                            baseConfig.systemKey,
                            1,
                        );
                        const cryptoSystemKey = crypto
                            .createHash("sha256")
                            .update(baseConfig.systemKey, "utf8")
                            .digest("hex");

                        const data = {
                            cryptoSecret,
                            systemKey: cryptoSystemKey,
                        };

                        results.push(
                            await this.__wsMgr.socketEmit(
                                socket,
                                apiPathSetSytemDelegate,
                                data,
                                ip,
                            ),
                        );
                    }
                    return results;
                } catch (e) {
                    return [{ success: false, ip: ip, error: e }];
                }
            };
            promises.push(_bindingAccount());
        }
        const result = await Promise.all(promises);
        const returnArr = utils.flatten<BFChainGodEyes.ApiReturnType>(result);
        const { respData } = baseUtil.calcResult(returnArr, "身份绑定");
        this.__logOpHelper.logOp(ctx, "绑定身份", respData);
        ctx.body = wrapResult(STATUS_CODE.OK, "", respData);
    }

    /**
     * 查询节点配置
     */
    @bindThis
    async getSystemConfig(ctx: KoaContext) {
        const systemKey = crypto
            .createHash("sha256")
            .update(baseConfig.systemKey, "utf8")
            .digest("hex");
        const data = {
            verifyType: SYSTEMVERIFYTYPE.SYSTEM_OWNER,
            verifyKey: systemKey,
        };
        const promises = [];
        for (const ip in configHelper.delegateConf) {
            const _getSystemConfig = async (): Promise<BFChainGodEyes.ApiReturnType> => {
                try {
                    const socket = await this.__wsMgr.getSocket(ip);
                    return await this.__wsMgr.socketEmit(
                        socket,
                        API_PATH.GET_SYSTEM_CONFIG,
                        data,
                        ip,
                    );
                } catch (e) {
                    return { success: false, ip: ip, error: e };
                }
            };
            promises.push(_getSystemConfig());
        }
        const returnArr = await Promise.all(promises);
        const { respData } = baseUtil.calcResult(returnArr, "查询节点管理配置");
        ctx.body = wrapResult(STATUS_CODE.OK, "", respData);
    }

    /**
     * 设置节点配置
     */
    @bindThis
    async setSystemConfig(ctx: KoaContext) {
        const body: BFChainGodEyes.BasicSetSystemConfigParam = ctx.request.body;
        let msg = `配置节点信息`;
        for (const param in body) {
            msg += `\n ${param}: ${(body as any)[param]}`;
        }

        const systemKey = crypto
            .createHash("sha256")
            .update(baseConfig.systemKey, "utf8")
            .digest("hex");
        const baseData = {
            verifyType: SYSTEMVERIFYTYPE.SYSTEM_OWNER,
            verifyKey: systemKey,
        };
        const promises = [];
        if (body.isDirectBroadcast === true) {
            if (!baseConfig.broadcast.manual) {
                await this.generateBroadcastList();
            }
        }
        const broadcastConfig = configHelper.broadcastConfig;
        for (const ip in configHelper.delegateConf) {
            const _setSystemConfig = async (): Promise<BFChainGodEyes.ApiReturnType> => {
                try {
                    const socket = await this.__wsMgr.getSocket(ip);
                    const _body = cloneDeep(body);
                    if (_body.isDirectBroadcast === true) {
                        _body.directBroadcast = {
                            block:
                                broadcastConfig.blockEnable === true
                                    ? broadcastConfig.info[ip]
                                    : [],
                            tr: broadcastConfig.trEnable === true ? broadcastConfig.info[ip] : [],
                        };
                    }
                    const data = Object.assign(baseData, _body);
                    return await this.__wsMgr.socketEmit(
                        socket,
                        API_PATH.SET_SYSTEM_CONFIG,
                        data,
                        ip,
                    );
                } catch (e) {
                    return { success: false, ip: ip, error: e };
                }
            };
            promises.push(_setSystemConfig());
        }
        const returnArr = await Promise.all(promises);
        const { respData } = baseUtil.calcResult(returnArr, "修改节点管理配置");
        this.__logOpHelper.logOp(ctx, msg, respData);
        ctx.body = wrapResult(STATUS_CODE.OK, "", respData);
    }

    /**
     * 生成所有节点的广播列表
     *
     */
    private async generateBroadcastList() {
        const delegateConf = configHelper.delegateConf;
        const ips = Object.keys(delegateConf);
        const broadcastCfg = baseConfig.broadcast;
        const protectNum = broadcastCfg.protectNum;
        const groupNum = broadcastCfg.groupNum;
        if (ips.length < protectNum + groupNum) {
            throw new Error(
                `节点数量(${ips.length})少于保护节点数+广播分组数(${protectNum +
                    groupNum})，请修改配置`,
            );
        }
        //受保护的节点
        const protectNodes: string[] = ips.splice(0, protectNum);
        //广播组
        const groupParentNodes: string[] = ips.splice(0, groupNum);
        const childGroups: string[][] = [];
        const groupLength = Math.ceil(ips.length / groupNum);
        for (let i = 0; i < groupNum; i++) {
            childGroups.push(ips.splice(0, groupLength));
        }
        let results: BFChainGodEyes.BroadcastInfo = {
            blockEnable: broadcastCfg.blockEnable,
            trEnable: broadcastCfg.trEnable,
            info: {},
        };
        //受保护的节点，广播列表为（所有组播父节点）
        for (let idx = 0; idx < protectNodes.length; idx++) {
            results.info[protectNodes[idx]] = groupParentNodes;
        }
        //组播父节点，广播列表为（所有受保护的节点 + 其他组播父节点 + 自己组的子节点）
        for (let idx = 0; idx < groupParentNodes.length; idx++) {
            results.info[groupParentNodes[idx]] = protectNodes
                .concat(
                    groupParentNodes.filter(node => {
                        if (groupParentNodes[idx] !== node) {
                            return node;
                        }
                    }),
                )
                .concat(childGroups[idx]);
        }
        //组播子节点，广播列表为（所有组播父节点）
        childGroups.forEach(groupChildNodes => {
            groupChildNodes.forEach(childIp => {
                results.info[childIp] = groupParentNodes;
            });
        });
        //替换list里的ip为secret
        for (const ip in results.info) {
            let list = results.info[ip];
            const newList: string[] = [];
            for (const ip of list) {
                const secret = delegateConf[ip][0];
                const address = await coreHelper.bfchainCore.accountBaseHelper.getAddressFromSecret(
                    secret,
                );
                newList.push(address);
            }
            results.info[ip] = newList;
        }
        configHelper.rewriteBroadcastList(JSON.stringify(results, null, 4));
    }

    /**
     * 设置矿机密码
     *
     * @param systemKey 旧密码
     * @param systemKeyNew 新密码
     */
    @bindThis
    async setSystemKey(ctx: KoaContext) {
        const body = ctx.request.body;
        const systemKey: string = body.systemKey;
        const systemKeyNew: string = body.systemKeyNew;
        if (systemKey !== baseConfig.systemKey) {
            throw new Error(`旧密码错误`);
        }
        if (systemKey === systemKeyNew) {
            throw new Error(`新旧密码一致，无法设置密码`);
        }

        const systemKeyOld = crypto
            .createHash("sha256")
            .update(baseConfig.systemKey, "utf8")
            .digest("hex");
        const data = {
            systemKeyOld: systemKeyOld,
            systemKeyNew: systemKeyNew,
        };
        const promises = [];
        for (const ip in configHelper.delegateConf) {
            const _sendSystemKey = async (): Promise<BFChainGodEyes.ApiReturnType> => {
                try {
                    const socket = await this.__wsMgr.getSocket(ip);
                    return await this.__wsMgr.socketEmit(socket, API_PATH.SET_SYSTEM_KEY, data, ip);
                } catch (e) {
                    return { success: false, ip: ip, error: e };
                }
            };
            promises.push(_sendSystemKey());
        }
        const returnArr = await Promise.all(promises);
        const { success, respData } = baseUtil.calcResult(returnArr, "设置密码");

        // TODO 这里需要考虑是否全部正确才去修改配置文件
        if (promises.length === success) {
            baseConfig.systemKey = systemKeyNew;
            fs.writeFileSync(configHelper.baseConfigPath, JSON.stringify(baseConfig, null, 4));
        }
        this.__logOpHelper.logOp(ctx, "设置节点密码", respData);
        ctx.body = wrapResult(STATUS_CODE.OK, "", respData);
    }

    /**
     * 设置节点管理员
     */
    @bindThis
    async setNodeAdmin(ctx: KoaContext) {
        const { data } = ctx.request.body;
        const systemKey = crypto
            .createHash("sha256")
            .update(configHelper.baseConfig.systemKey, "utf8")
            .digest("hex");
        const promiseArr = [];
        for (const { addSecrets, delSecrets, ip } of data) {
            const _setNodeAdmin = async (): Promise<BFChainGodEyes.ApiReturnType[]> => {
                try {
                    const socket = await this.__wsMgr.getSocket(ip);
                    let results: BFChainGodEyes.ApiReturnType[] = [];
                    for (const addSecret of addSecrets) {
                        const data = {
                            systemKey,
                            systemAdminAddress: addSecret,
                        };
                        results.push(
                            await this.__wsMgr.socketEmit(
                                socket,
                                API_PATH.ADD_SYSTEM_ADMIN,
                                data,
                                ip,
                            ),
                        );
                    }
                    for (const delSecret of delSecrets) {
                        const data = {
                            systemKey,
                            systemAdminAddress: delSecret,
                        };
                        results.push(
                            await this.__wsMgr.socketEmit(
                                socket,
                                API_PATH.ADD_SYSTEM_ADMIN,
                                data,
                                ip,
                            ),
                        );
                    }
                    return results;
                } catch (e) {
                    return [{ success: false, ip: ip, error: e }];
                }
            };
            promiseArr.push(_setNodeAdmin());
        }
        const result = await Promise.all(promiseArr);
        const returnArr = utils.flatten<BFChainGodEyes.ApiReturnType>(result);
        const { respData } = baseUtil.calcResult(returnArr, "设置管理员");
        this.__logOpHelper.logOp(ctx, "设置节点管理员", respData);
        ctx.body = wrapResult(STATUS_CODE.OK, "", respData);
    }

    /**
     * 获取节点管理员
     */
    @bindThis
    async getNodeAdmin(ctx: KoaContext) {
        const { ips } = ctx.request.body;
        const systemKey = crypto
            .createHash("sha256")
            .update(configHelper.baseConfig.systemKey, "utf8")
            .digest("hex");
        const promiseArr = [];
        const data = {
            systemKey,
        };
        for (const ip of ips) {
            const _getNodeAdmin = async (): Promise<BFChainGodEyes.ApiReturnType> => {
                try {
                    const socket = await this.__wsMgr.getSocket(ip);
                    return await this.__wsMgr.socketEmit(
                        socket,
                        API_PATH.GET_SYSTEM_ADMIN,
                        data,
                        ip,
                    );
                } catch (e) {
                    return { success: false, ip: ip, error: e };
                }
            };
            promiseArr.push(_getNodeAdmin());
        }
        const returnArr = await Promise.all(promiseArr);
        const { respData } = baseUtil.calcResult(returnArr, "获取管理员");
        this.__logOpHelper.logOp(ctx, "获取节点管理员", respData);
        ctx.body = wrapResult(STATUS_CODE.OK, "", respData);
    }
}
