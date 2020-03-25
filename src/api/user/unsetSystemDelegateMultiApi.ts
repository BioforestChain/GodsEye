import * as crypto from "crypto";
import * as io from "socket.io-client";
import { BaseApi } from "../baseApi";
import { cryptoUtil } from "../../helpers/cryptoUtil";
import { errorCode } from "../../helpers/errorCode";
import { Injectable, Inject } from "@bfchain/util";
import { WsManager } from "../../helpers/wsManager";
import { utils } from "../../helpers/utils";

@Injectable()
export class UnsetSystemDelegateMultiApi extends BaseApi {
    constructor(protected __wsMgr: WsManager) {
        super(__wsMgr);
    }

    /**
     * 解绑受托人
     *
     * @return SystemTools.ApiRetData
     */
    async unsetSystemDelegate(): Promise<SystemTools.ApiRetData> {
        this.loadConfig();
        const promises = [];
        for (const ip in this._delegateConf) {
            promises.push(this.sendDelegates(ip, this._delegateConf[ip]));
        }
        const result = await Promise.all(promises);
        let returnArr = utils.flatten<SystemTools.ReturnParamsType>(result);
        const { respData } = this.calcResult(returnArr, "受托人解绑");
        return respData;
    }

    async sendDelegates(
        ip: string,
        delegatesSecret: string[],
    ): Promise<SystemTools.ReturnParamsType[]> {
        try {
            const socket = await this.getSocket(ip);
            let results: SystemTools.ReturnParamsType[] = [];
            for (const delegateSecret of delegatesSecret) {
                const cryptoSecret = cryptoUtil.aes256Encrypt(
                    delegateSecret,
                    this._baseConfig.systemKey,
                    1,
                );
                const cryptoSystemKey = crypto
                    .createHash("sha256")
                    .update(this._baseConfig.systemKey, "utf8")
                    .digest("hex");

                const data = {
                    cryptoSecret,
                    systemKey: cryptoSystemKey,
                };

                results.push(
                    await this.__wsMgr.socketEmit(
                        socket,
                        "post/api/system/unsetSystemDelegateMutli",
                        data,
                        ip,
                    ),
                );
            }
            return results;
        } catch (e) {
            return [{ success: false, ip: ip, error: e }];
        }
    }
}
