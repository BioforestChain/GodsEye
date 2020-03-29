import { wrapResult } from "../helpers/wrapResult";
import { STATUS_CODE } from "../helpers/common";
import { Injectable } from "@bfchain/util";
import { SetSystemDelegateMultiApi } from "../api/user/setSystemDelegateMultiApi";
import { decodeByContext } from "../helpers/token";
import { logger } from "../logger";

/**
 * 绑定受托人
 */
@Injectable()
export class SetSystemDelegateMulti implements RouteInterface {
    constructor(private __setSystemDelegateApi: SetSystemDelegateMultiApi) {}

    execute = async (ctx: KoaContext) => {
        const respData = await this.__setSystemDelegateApi.execute();
        const userInfo = decodeByContext(ctx);
        logger.printLog(`${userInfo.user}执行了 绑定受托人 `);
        ctx.body = wrapResult(STATUS_CODE.OK, "", respData);
    };
}
