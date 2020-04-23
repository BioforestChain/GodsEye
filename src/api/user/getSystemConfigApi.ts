import * as crypto from "crypto";
import { BaseApi } from "../baseApi";
import { cryptoUtil } from "../../helpers/cryptoUtil";
import { Injectable } from "@bfchain/util";
import { utils } from "../../helpers/utils";
import { API_PATH } from "../../helpers/common";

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
        this.loadConfig();
        const promises = [];

        for (const ip in this._delegateConf) {
            promises.push(this.getSystemConfig(ip));
        }
        const returnArr = await Promise.all(promises);
        const { success, respData } = this.calcResult(returnArr, "查询节点管理配置", false);

        return respData;
    }

    async getSystemConfig(ip: string): Promise<BFChainGodEyes.ApiReturnType> {
        try {
            const socket = await this.getSocket(ip);
            // let results: BFChainGodEyes.ApiReturnType = [];
            // 矿机管理校验类别
            const SYSTEMVERIFYTYPE = {
                /**
                 * SYSTEM_OWNER: 矿机拥有者
                 */
                SYSTEM_OWNER: "001",
                /**
                 * SYSTEM_ADMIN: 矿机管理员
                 */
                SYSTEM_ADMIN: "002",
                /**
                 * SYSTEM_OTHER: 矿机其他人员
                 */
                SYSTEM_OTHER: "999",
            };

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
