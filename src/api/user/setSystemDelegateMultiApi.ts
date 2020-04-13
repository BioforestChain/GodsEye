import * as crypto from "crypto";
import { BaseApi } from "../baseApi";
import { cryptoUtil } from "../../helpers/cryptoUtil";
import { Injectable } from "@bfchain/util";
import { utils } from "../../helpers/utils";
import { API_PATH } from "../../helpers/common";
import { ConfigHelper } from "../../../src/helpers/config/configHelper";

@Injectable()
export class SetSystemDelegateMultiApi extends BaseApi implements BFChainGodEyes.ApiInterface {
    constructor(private __ConfigHelper: ConfigHelper) {
        super();
    }

    /**
     * 绑定受托人
     *
     * @return ApiRetData
     */
    async execute(): Promise<BFChainGodEyes.ApiRetData> {
        this.loadConfig();
        const promises = [];
        for (const ip in this._delegateConf) {
            promises.push(this.sendDelegates(ip, this._delegateConf[ip]));
        }
        const result = await Promise.all(promises);
        let returnArr = utils.flatten<BFChainGodEyes.ApiReturnType>(result);
        const { respData } = this.calcResult(returnArr, "受托人绑定");
        return respData;
    }

    async sendDelegates(
        ip: string,
        delegatesSecret: string[]
    ): Promise<BFChainGodEyes.ApiReturnType[]> {
        try {
            const socket = await this.getSocket(ip);
            let results: BFChainGodEyes.ApiReturnType[] = [];
            let apiPathSetSytemDelegate = API_PATH.SET_SYSTEM_DELEGATE_MULTI;
            if (!this.__ConfigHelper.baseConfig.allowMultiDelegate){
                apiPathSetSytemDelegate = API_PATH.SET_SYSTEM_DELEGATE;
            }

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
                    await this.__wsMgr.socketEmit(socket, apiPathSetSytemDelegate, data, ip),
                );
            }
            return results;
        } catch (e) {
            return [{ success: false, ip: ip, error: e }];
        }
    }
}
