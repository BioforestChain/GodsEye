import { wrapResult, wrapMessage } from "../helpers/wrapResult";
import { STATUS_CODE } from "../helpers/common";
import { Injectable } from "@bfchain/util";
import { UnsetSystemDelegateMultiApi } from "../api/user/unsetSystemDelegateMultiApi";
import { decodeByContext } from "../helpers/token";
import { logger } from "../logger";
import { LarkHelper } from "../helpers/larkHelper";

/**
 * 解绑受托人
 */
@Injectable()
export class UnsetSystemDelegateMulti implements BFChainGodEyes.RouteInterface {
    constructor(
        private __unsetSystemDelegateApi: UnsetSystemDelegateMultiApi,
        private __larkHelper: LarkHelper,
    ) {}

    execute = async (ctx: KoaContext) => {
        const respData = await this.__unsetSystemDelegateApi.execute();
        const userInfo = decodeByContext(ctx);
        const msg = `${userInfo.name} 执行了 解绑受托人 ` + wrapMessage(respData);
        logger.printLog(msg);
        this.__larkHelper.emit("sendMsg", msg);
        ctx.body = wrapResult(STATUS_CODE.OK, "", respData);
    };
}
