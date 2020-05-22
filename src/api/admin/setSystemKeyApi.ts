import * as fs from "fs";
import * as crypto from "crypto";
import { BaseApi } from "../baseApi";
import { Injectable } from "@bfchain/util";
import { API_PATH } from "../../common";
import { configHelper } from "../../helpers/config/configHelper";

@Injectable()
export class SetSystemKeyApi extends BaseApi implements BFChainGodEyes.ApiInterface {
    constructor() {
        super();
    }

    /**
     * 设置矿机密码
     *
     * @param systemKey 旧密码
     * @param systemKeyNew 新密码
     * @return ApiRetData
     */
    async execute(systemKey: string, systemKeyNew: string): Promise<BFChainGodEyes.ApiRetData> {
        if (systemKey !== this._baseConfig.systemKey) {
            throw new Error(`旧密码错误`);
        }
        if (systemKey === systemKeyNew) {
            throw new Error(`新旧密码一致，无法设置密码`);
        }
        const promises = [];
        for (const ip in configHelper.delegateConf) {
            promises.push(this.sendSystemKey(ip, systemKeyNew));
        }
        const returnArr = await Promise.all(promises);
        const { success, respData } = this.calcResult(returnArr, "设置密码");

        // TODO 这里需要考虑是否全部正确才去修改配置文件
        if (promises.length === success) {
            this._baseConfig.systemKey = systemKeyNew;
            fs.writeFileSync(this._baseConfigPath, JSON.stringify(this._baseConfig, null, 4));
        }
        return respData;
    }

    async sendSystemKey(ip: string, systemKeyNew: string): Promise<BFChainGodEyes.ApiReturnType> {
        try {
            const socket = await this.getSocket(ip);
            const systemKeyOld = crypto
                .createHash("sha256")
                .update(this._baseConfig.systemKey, "utf8")
                .digest("hex");

            const data = {
                systemKeyOld: systemKeyOld,
                systemKeyNew: systemKeyNew,
            };
            return await this.__wsMgr.socketEmit(socket, API_PATH.SET_SYSTEM_KEY, data, ip);
        } catch (e) {
            return { success: false, ip: ip, error: e };
        }
    }
}
