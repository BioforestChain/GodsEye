import { wrapResult } from "../helpers/wrapResult";
import { STATUS_CODE } from "../helpers/common";
import { Injectable } from "@bfchain/util";
import { SetSystemConfigApi } from "../api/user/SetSystemConfigApi";
import { LogOpHelper } from "../helpers/logOpHelper";

/**
 * 绑定受托人
 */
@Injectable()
export class SetSystemConfig implements BFChainGodEyes.RouteInterface {
    constructor(
        private __setSystemConfig: SetSystemConfigApi,
        private __logOpHelper: LogOpHelper,
    ) {}

    execute = async (ctx: KoaContext) => {
        const respData = await this.__setSystemConfig.execute(ctx.request.body);
        this.__logOpHelper.logOp(ctx, "配置节点信息", respData);
        ctx.body = wrapResult(STATUS_CODE.OK, "", respData);
    };
}
