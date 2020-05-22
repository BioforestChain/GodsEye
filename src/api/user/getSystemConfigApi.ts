import * as crypto from "crypto";
import { BaseApi } from "../baseApi";
import { Injectable } from "@bfchain/util";
import { API_PATH, SYSTEMVERIFYTYPE } from "../../common";
import { configHelper } from "../../helpers/config/configHelper";

@Injectable()
export class GetSystemConfigApi extends BaseApi implements BFChainGodEyes.ApiInterface {
    constructor() {
        super();
    }

    /**
     * 查询节点配置
     *
     * @return ApiRetData
     */
    async execute(): Promise<BFChainGodEyes.ApiRetData> {
        const promises = [];

        for (const ip in configHelper.delegateConf) {
            promises.push(this.getSystemConfig(ip));
        }
        const returnArr = await Promise.all(promises);
        const { success, respData } = this.calcResult(returnArr, "查询节点管理配置", false);

        return respData;
    }

    async getSystemConfig(ip: string): Promise<BFChainGodEyes.ApiReturnType> {
        try {
            const socket = await this.getSocket(ip);

            const systemKey = crypto
                .createHash("sha256")
                .update(this._baseConfig.systemKey, "utf8")
                .digest("hex");

            const data = {
                verifyType: SYSTEMVERIFYTYPE.SYSTEM_OWNER,
                verifyKey: systemKey,
            };

            return await this.__wsMgr.socketEmit(socket, API_PATH.GET_SYSTEM_CONFIG, data, ip);
        } catch (e) {
            return { success: false, ip: ip, error: e };
        }
    }
}
