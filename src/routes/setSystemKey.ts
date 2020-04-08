import { wrapResult } from "../helpers/wrapResult";
import { STATUS_CODE } from "../helpers/common";
import { SetSystemKeyApi } from "../api/admin/setSystemKeyApi";
import { Injectable } from "@bfchain/util";
import { LogOpHelper } from "../helpers/logOpHelper";

@Injectable()
export class SetSystemKey implements BFChainGodEyes.RouteInterface {
    constructor(private __setSystemKeyApi: SetSystemKeyApi, private __logOpHelper: LogOpHelper) {}

    execute = async (ctx: KoaContext) => {
        const body = ctx.request.body;
        const systemKey: string = body.systemKey;
        const systemKeyNew: string = body.systemKeyNew;
        const respData = await this.__setSystemKeyApi.execute(systemKey, systemKeyNew);
        this.__logOpHelper.logOp(ctx, "设置节点密码", respData);
        ctx.body = wrapResult(STATUS_CODE.OK, "", respData);
    };
}
