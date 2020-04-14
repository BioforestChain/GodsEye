import { wrapResult } from "../helpers/wrapResult";
import { STATUS_CODE } from "../helpers/common";
import { Injectable } from "@bfchain/util";
import { GetSystemConfigApi } from "../api/user/GetSystemConfigApi";
import { LogOpHelper } from "../helpers/logOpHelper";

/**
 * 绑定受托人
 */
@Injectable()
export class GetSystemConfig implements BFChainGodEyes.RouteInterface {
    constructor(private __getSystemConfig: GetSystemConfigApi) {}

    execute = async (ctx: KoaContext) => {
        const respData = await this.__getSystemConfig.execute();
        ctx.body = wrapResult(STATUS_CODE.OK, "", respData);
    };
}
