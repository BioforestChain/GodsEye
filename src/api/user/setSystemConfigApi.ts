import * as crypto from "crypto";
import { BaseApi } from "../baseApi";
import { Injectable } from "@bfchain/util";
import { API_PATH, SYSTEMVERIFYTYPE } from "../../common";
import { configHelper } from "../../helpers/config/configHelper";
import { coreHelper } from "../../helpers/coreFactory";
import cloneDeep from "lodash.clonedeep";

@Injectable()
export class SetSystemConfigApi extends BaseApi implements BFChainGodEyes.ApiInterface {
    constructor() {
        super();
    }

    /**
     * 设置节点配置
     *
     * @return ApiRetData
     */
    async execute(
        body: BFChainGodEyes.BasicSetSystemConfigParam,
    ): Promise<BFChainGodEyes.ApiRetData> {
        const promises = [];
        if (body.isDirectBroadcast === true) {
            if (!configHelper.baseConfig.broadcast.manual) {
                await this.generateBroadcastList();
            }
        }
        const broadcastConfig = configHelper.broadcastConfig;
        for (const ip in configHelper.delegateConf) {
            const _body = cloneDeep(body);
            if (_body.isDirectBroadcast === true) {
                _body.directBroadcast = {
                    block: broadcastConfig.blockEnable === true ? broadcastConfig.info[ip] : [],
                    tr: broadcastConfig.trEnable === true ? broadcastConfig.info[ip] : [],
                };
            }
            promises.push(this.setSystemConfig(ip, _body));
        }
        const returnArr = await Promise.all(promises);
        const { respData } = this.calcResult(returnArr, "修改节点管理配置");

        return respData;
    }

    /**
     * 生成所有节点的广播列表
     *
     * @return
     */
    async generateBroadcastList() {
        const delegateConf = configHelper.delegateConf;
        const ips = Object.keys(delegateConf);
        const broadcastCfg = configHelper.baseConfig.broadcast;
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

    async setSystemConfig(
        ip: string,
        body: BFChainGodEyes.BasicSetSystemConfigParam,
    ): Promise<BFChainGodEyes.ApiReturnType> {
        try {
            const socket = await this.getSocket(ip);

            const systemKey = crypto
                .createHash("sha256")
                .update(this._baseConfig.systemKey, "utf8")
                .digest("hex");

            const baseData = {
                verifyType: SYSTEMVERIFYTYPE.SYSTEM_OWNER,
                verifyKey: systemKey,
            };

            const data = Object.assign(baseData, body);

            return await this.__wsMgr.socketEmit(socket, API_PATH.SET_SYSTEM_CONFIG, data, ip);
        } catch (e) {
            return { success: false, ip: ip, error: e };
        }
    }
}
