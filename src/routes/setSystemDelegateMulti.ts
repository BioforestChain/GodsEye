import { wrapResult } from "../helpers/wrapResult";
import { STATUS_CODE } from "../helpers/common";
import { Injectable } from "@bfchain/util";
import { SetSystemDelegateMultiApi } from "../api/user/setSystemDelegateMultiApi";

/**
 * 绑定受托人
 */
@Injectable()
export class SetSystemDelegateMulti implements RouteInterface {
    constructor(private __setSystemDelegateApi: SetSystemDelegateMultiApi) {}

    execute = async (ctx: KoaContext) => {
        const respData = await this.__setSystemDelegateApi.execute();
        ctx.body = wrapResult(STATUS_CODE.OK, "", respData);
    };
}
