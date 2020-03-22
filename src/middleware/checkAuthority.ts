import { STATUS_CODE } from "../helpers/common";
import { wrapResult } from "../helpers/wrapResult";
import { ParameterizedContext, Next } from "koa";
import { decode } from "../helpers/token";

export const checkAuthority = async (ctx: ParameterizedContext, next: Next) => {
    if (/^\/api\/admin\//.test(ctx.url)) {
        let token = ctx.cookies.get("jwt");
        let userInfo = decode(token as string);
        if (userInfo.authority !== "admin") {
            ctx.status = STATUS_CODE.PERMISSION_DINIED;
            ctx.body = wrapResult(ctx.status, "permission denied");
            return;
        }
    }
    await next();
};
