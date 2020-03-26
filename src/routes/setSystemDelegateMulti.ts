import { wrapResult } from "../helpers/wrapResult";
import { STATUS_CODE } from "../helpers/common";
import * as util from "util";
import { Injectable, Inject } from "@bfchain/util";
import { SetSystemDelegateMultiApi } from "../api/user/setSystemDelegateMultiApi";

/**
 * 绑定受托人
 */
@Injectable()
export class SetSystemDelegateMulti implements routeInterface {
    @Inject(SetSystemDelegateMultiApi)
    private __setSystemDelegateApi!: SetSystemDelegateMultiApi;
    constructor() {}

    execute = async (ctx: KoaContext) => {
        try {
            const respData = await this.__setSystemDelegateApi.execute();
            ctx.body = wrapResult(STATUS_CODE.OK, "", respData);
        } catch (e) {
            ctx.body = wrapResult(STATUS_CODE.OK, util.format(e.message));
        }
    };
}
