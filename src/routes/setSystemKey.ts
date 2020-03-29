import { wrapResult } from "../helpers/wrapResult";
import { STATUS_CODE } from "../helpers/common";
import { SetSystemKeyApi } from "../api/admin/setSystemKeyApi";
import { Injectable } from "@bfchain/util";
import { decodeByContext } from "../helpers/token";
import { logger } from "../logger";

@Injectable()
export class SetSystemKey implements RouteInterface {
    constructor(private __setSystemKeyApi: SetSystemKeyApi) {}

    execute = async (ctx: KoaContext) => {
        const body = ctx.request.body;
        const systemKey: string = body.systemKey;
        const systemKeyNew: string = body.systemKeyNew;
        const respData = await this.__setSystemKeyApi.execute(systemKey, systemKeyNew);
        const userInfo = decodeByContext(ctx);
        logger.printLog(`${userInfo.user}执行了 设置节点密码 `);
        ctx.body = wrapResult(STATUS_CODE.OK, "", respData);
    };
}
