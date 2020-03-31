import { wrapResult, wrapMessage } from "../helpers/wrapResult";
import { STATUS_CODE } from "../helpers/common";
import { SetSystemKeyApi } from "../api/admin/setSystemKeyApi";
import { Injectable } from "@bfchain/util";
import { decodeByContext } from "../helpers/token";
import { logger } from "../logger";
import { LarkHelper } from "../helpers/larkHelper";

@Injectable()
export class SetSystemKey implements BFChainGodEyes.RouteInterface {
    constructor(private __setSystemKeyApi: SetSystemKeyApi, private __larkHelper: LarkHelper) {}

    execute = async (ctx: KoaContext) => {
        const body = ctx.request.body;
        const systemKey: string = body.systemKey;
        const systemKeyNew: string = body.systemKeyNew;
        const respData = await this.__setSystemKeyApi.execute(systemKey, systemKeyNew);
        const userInfo = decodeByContext(ctx);
        const msg = `${userInfo.user} 执行了 设置节点密码 ` + wrapMessage(respData);
        logger.printLog(msg);
        this.__larkHelper.emit("sendMsg", msg);
        ctx.body = wrapResult(STATUS_CODE.OK, "", respData);
    };
}
