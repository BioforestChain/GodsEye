import { wrapResult } from "../helpers/wrapResult";
import { STATUS_CODE } from "../helpers/common";
import { Injectable } from "@bfchain/util";
import { SetSystemDelegateMultiApi } from "../api/user/setSystemDelegateMultiApi";
import { LogOpHelper } from "../helpers/logOpHelper";

/**
 * 绑定受托人
 */
@Injectable()
export class SetSystemDelegateMulti implements BFChainGodEyes.RouteInterface {
    constructor(
        private __setSystemDelegateApi: SetSystemDelegateMultiApi,
        private __logOpHelper: LogOpHelper,
    ) {}

    execute = async (ctx: KoaContext) => {
        const respData = await this.__setSystemDelegateApi.execute();
        this.__logOpHelper.logOp(ctx, "绑定受托人", respData);
        ctx.body = wrapResult(STATUS_CODE.OK, "", respData);
    };
}
