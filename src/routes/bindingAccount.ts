import { wrapResult } from "../helpers/wrapResult";
import { STATUS_CODE } from "../helpers/common";
import { Injectable } from "@bfchain/util";
import { BindingAccountApi } from "../api/user/bindingAccountApi";
import { LogOpHelper } from "../helpers/logOpHelper";

@Injectable()
export class BindingAccount implements BFChainGodEyes.RouteInterface {
    constructor(
        private __setSystemDelegateApi: BindingAccountApi,
        private __logOpHelper: LogOpHelper,
    ) {}

    execute = async (ctx: KoaContext) => {
        const respData = await this.__setSystemDelegateApi.execute();
        this.__logOpHelper.logOp(ctx, "绑定身份", respData);
        ctx.body = wrapResult(STATUS_CODE.OK, "", respData);
    };
}
