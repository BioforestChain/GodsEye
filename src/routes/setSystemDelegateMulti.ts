import { wrapResult, wrapMessage } from "../helpers/wrapResult";
import { STATUS_CODE } from "../helpers/common";
import { Injectable } from "@bfchain/util";
import { SetSystemDelegateMultiApi } from "../api/user/setSystemDelegateMultiApi";
import { decodeByContext } from "../helpers/token";
import { logger } from "../logger";
import { LarkHelper } from "../helpers/larkHelper";

/**
 * 绑定受托人
 */
@Injectable()
export class SetSystemDelegateMulti implements BFChainGodEyes.RouteInterface {
    constructor(
        private __setSystemDelegateApi: SetSystemDelegateMultiApi,
        private __larkHelper: LarkHelper,
    ) {}

    execute = async (ctx: KoaContext) => {
        const respData = await this.__setSystemDelegateApi.execute();
        const userInfo = decodeByContext(ctx);
        let msg = `${userInfo.name} 执行了 绑定受托人` + wrapMessage(respData);
        logger.printLog(msg);
        this.__larkHelper.emit("sendMsg", msg);
        ctx.body = wrapResult(STATUS_CODE.OK, "", respData);
    };
}
