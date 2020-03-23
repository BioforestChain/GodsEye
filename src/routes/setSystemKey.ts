import { ParameterizedContext } from "koa";
import { wrapResult } from "../helpers/wrapResult";
import { STATUS_CODE } from "../helpers/common";
import util from "util";
import { setSystemKeyApi } from "../api/admin/setSystemKeyApi";

export const setSystemKey = async (ctx: ParameterizedContext) => {
    try {
        let body = ctx.request.body;
        let systemKey: string = body.systemKey;
        let systemKeyNew: string = body.systemKeyNew;
        let msg = await setSystemKeyApi.setSystemKey(systemKey, systemKeyNew);
        ctx.body = wrapResult(STATUS_CODE.OK, msg);
    } catch (e) {
        ctx.status = STATUS_CODE.BAD_REQUEST;
        ctx.body = wrapResult(ctx.status, util.format(e.message));
    }
};