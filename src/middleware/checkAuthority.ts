import { STATUS_CODE } from "../helpers/common";
import { wrapResult } from "../helpers/wrapResult";
import { ParameterizedContext, Next } from "koa";
import { decode } from "../helpers/token";

export const checkAuthority = async (ctx: ParameterizedContext, next: Next) => {
    if (/^\/api\/admin\//.test(ctx.url)) {
        const token = ctx.cookies.get("jwt");
        const userInfo = decode(token as string);
        if (userInfo.authority !== "admin") {
            ctx.body = wrapResult(STATUS_CODE.PERMISSION_DINIED, "permission denied");
            return;
        }
    }
    await next();
};
