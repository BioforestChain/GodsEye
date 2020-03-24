import { ParameterizedContext } from "koa";
import { wrapResult } from "../helpers/wrapResult";
import { STATUS_CODE } from "../helpers/common";
import * as util from "util";
import { setSystemKeyApi } from "../api/admin/setSystemKeyApi";

export const setSystemKey = async (ctx: ParameterizedContext) => {
    try {
        const body = ctx.request.body;
        const systemKey: string = body.systemKey;
        const systemKeyNew: string = body.systemKeyNew;
        const msg = await setSystemKeyApi.setSystemKey(systemKey, systemKeyNew);
        ctx.body = wrapResult(STATUS_CODE.OK, msg);
    } catch (e) {
        ctx.body = wrapResult(STATUS_CODE.OK, util.format(e.message));
    }
};
