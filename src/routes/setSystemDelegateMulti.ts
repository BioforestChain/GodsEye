import { ParameterizedContext } from "koa";
import { wrapResult } from "../helpers/wrapResult";
import { STATUS_CODE } from "../helpers/common";
import util from "util";
import { setSystemDelegateApi } from "../api/user/setSystemDelegateMultiApi";

export const setSystemDelegate = async (ctx: ParameterizedContext) => {
    try {
        let msg = await setSystemDelegateApi.setSystemDelegate();
        ctx.body = wrapResult(STATUS_CODE.OK, msg);
    } catch (e) {
        ctx.status = STATUS_CODE.BAD_REQUEST;
        ctx.body = wrapResult(ctx.status, util.format(e.message));
    }
};