import { wrapResult } from "../helpers/wrapResult";
import { STATUS_CODE } from "../helpers/common";
import * as util from "util";
import { Injectable, Inject } from "@bfchain/util";
import { UnsetSystemDelegateMultiApi } from "../api/user/unsetSystemDelegateMultiApi";

/**
 * 解绑受托人
 */
@Injectable()
export class UnsetSystemDelegateMulti implements routeInterface {
    @Inject(UnsetSystemDelegateMultiApi)
    private __unsetSystemDelegateApi!: UnsetSystemDelegateMultiApi;
    constructor() {}

    execute = async (ctx: KoaContext) => {
        try {
            const respData = await this.__unsetSystemDelegateApi.execute();
            ctx.body = wrapResult(STATUS_CODE.OK, "", respData);
        } catch (e) {
            ctx.body = wrapResult(STATUS_CODE.OK, util.format(e.message));
        }
    };
}
