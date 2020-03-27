import { wrapResult } from "../helpers/wrapResult";
import { STATUS_CODE } from "../helpers/common";
import { Injectable } from "@bfchain/util";
import { UnsetSystemDelegateMultiApi } from "../api/user/unsetSystemDelegateMultiApi";

/**
 * 解绑受托人
 */
@Injectable()
export class UnsetSystemDelegateMulti implements routeInterface {
    constructor(private __unsetSystemDelegateApi: UnsetSystemDelegateMultiApi) {}

    execute = async (ctx: KoaContext) => {
        const respData = await this.__unsetSystemDelegateApi.execute();
        ctx.body = wrapResult(STATUS_CODE.OK, "", respData);
    };
}
