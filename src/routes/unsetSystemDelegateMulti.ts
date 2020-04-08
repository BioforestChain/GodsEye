import { wrapResult } from "../helpers/wrapResult";
import { STATUS_CODE } from "../helpers/common";
import { Injectable } from "@bfchain/util";
import { UnsetSystemDelegateMultiApi } from "../api/user/unsetSystemDelegateMultiApi";
import { LogOpHelper } from "../helpers/logOpHelper";

/**
 * 解绑受托人
 */
@Injectable()
export class UnsetSystemDelegateMulti implements BFChainGodEyes.RouteInterface {
    constructor(
        private __unsetSystemDelegateApi: UnsetSystemDelegateMultiApi,
        private __logOpHelper: LogOpHelper,
    ) {}

    execute = async (ctx: KoaContext) => {
        const respData = await this.__unsetSystemDelegateApi.execute();
        this.__logOpHelper.logOp(ctx, "解绑受托人", respData);
        ctx.body = wrapResult(STATUS_CODE.OK, "", respData);
    };
}
