import { ParameterizedContext } from "koa";
import { wrapResult } from "../helpers/wrapResult";
import { STATUS_CODE } from "../helpers/common";
import * as util from "util";
import { setSystemDelegateApi } from "../api/user/setSystemDelegateMultiApi";

export const setSystemDelegate = async (ctx: ParameterizedContext) => {
    try {
        const msg = await setSystemDelegateApi.setSystemDelegate();
        ctx.body = wrapResult(STATUS_CODE.OK, msg);
    } catch (e) {
        ctx.body = wrapResult(STATUS_CODE.OK, util.format(e.message));
    }
};
