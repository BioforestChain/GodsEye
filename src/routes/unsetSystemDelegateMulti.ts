import { wrapResult } from "../helpers/wrapResult";
import { STATUS_CODE } from "../helpers/common";
import { Injectable } from "@bfchain/util";
import { UnsetSystemDelegateMultiApi } from "../api/user/unsetSystemDelegateMultiApi";
import { decodeByContext } from "../helpers/token";
import { logger } from "../logger";

/**
 * 解绑受托人
 */
@Injectable()
export class UnsetSystemDelegateMulti implements RouteInterface {
    constructor(private __unsetSystemDelegateApi: UnsetSystemDelegateMultiApi) {}

    execute = async (ctx: KoaContext) => {
        const respData = await this.__unsetSystemDelegateApi.execute();
        const userInfo = decodeByContext(ctx);
        logger.printLog(`${userInfo.user}执行了 解绑受托人 `);
        ctx.body = wrapResult(STATUS_CODE.OK, "", respData);
    };
}
