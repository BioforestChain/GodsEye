import { ParameterizedContext } from "koa";
import { wrapResult } from "../helpers/wrapResult";
import { STATUS_CODE } from "../helpers/common";
import * as util from "util";
import { unsetSystemDelegateApi } from "../api/user/unsetSystemDelegateMultiApi";

export const unsetSystemDelegate = async (ctx: ParameterizedContext) => {
    try {
        const msg = await unsetSystemDelegateApi.unsetSystemDelegate();
        ctx.body = wrapResult(STATUS_CODE.OK, msg);
    } catch (e) {
        ctx.body = wrapResult(STATUS_CODE.OK, util.format(e.message));
    }
};
