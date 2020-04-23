import * as crypto from "crypto";
import { BaseApi } from "../baseApi";
import { cryptoUtil } from "../../helpers/cryptoUtil";
import { Injectable } from "@bfchain/util";
import { utils } from "../../helpers/utils";
import { API_PATH } from "../../helpers/common";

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
    async execute(body: BFChainGodEyes.BasicSetSystemConfigParam): Promise<BFChainGodEyes.ApiRetData> {
        this.loadConfig();
        const promises = [];

        for (const ip in this._delegateConf) {
            promises.push(this.setSystemConfig(ip,body));
        }
        const returnArr = await Promise.all(promises);
        const { success, respData } = this.calcResult(returnArr, "修改节点管理配置");

        return respData;
    }

    async setSystemConfig(ip: string,body:BFChainGodEyes.BasicSetSystemConfigParam): Promise<BFChainGodEyes.ApiReturnType> {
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

            const baseData = {
                verifyType: SYSTEMVERIFYTYPE.SYSTEM_OWNER,
                verifyKey: systemKey,
            };

            const data = Object.assign(baseData,body)

            return await this.__wsMgr.socketEmit(socket, API_PATH.SET_SYSTEM_CONFIG, data, ip);

        } catch (e) {
            return { success: false, ip: ip, error: e };
        }
    }
}
