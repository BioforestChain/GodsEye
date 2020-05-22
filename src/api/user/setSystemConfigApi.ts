import * as crypto from "crypto";
import { BaseApi } from "../baseApi";
import { Injectable, cacheGetter } from "@bfchain/util";
import { API_PATH, SYSTEMVERIFYTYPE } from "../../common";
import { configHelper } from "../../helpers/config/configHelper";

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
        const broadcastConfig = configHelper.broadcastConfig;
        for (const ip in configHelper.delegateConf) {
            if (body.directBroadcast !== undefined) {
                body.directBroadcast = {
                    block: broadcastConfig[ip],
                    tr: broadcastConfig[ip],
                };
            }
            promises.push(this.setSystemConfig(ip, body));
        }
        const returnArr = await Promise.all(promises);
        const { respData } = this.calcResult(returnArr, "修改节点管理配置");

        return respData;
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
