import { ParameterizedContext } from "koa";
import { wrapResult } from "../helpers/wrapResult";
import { STATUS_CODE } from "../helpers/common";
import util from "util";
import { unsetSystemDelegateApi } from "../api/user/unsetSystemDelegateMultiApi";

export const unsetSystemDelegate = async (ctx: ParameterizedContext) => {
    try {
        let msg = await unsetSystemDelegateApi.unsetSystemDelegate();
        ctx.body = wrapResult(STATUS_CODE.OK, msg);
    } catch (e) {
        ctx.status = STATUS_CODE.BAD_REQUEST;
        ctx.body = wrapResult(ctx.status, util.format(e.message));
    }
};