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
    constructor(
        private __getSystemConfig: GetSystemConfigApi,
        private __logOpHelper: LogOpHelper,
    ) {}

    execute = async (ctx: KoaContext) => {
        const respData = await this.__getSystemConfig.execute();
        this.__logOpHelper.logOp(ctx, "配置节点信息", respData);
        ctx.body = wrapResult(STATUS_CODE.OK, "", respData);
    };
}
