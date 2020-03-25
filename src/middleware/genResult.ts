import { STATUS_CODE } from "../helpers/common";
import { wrapResult } from "../helpers/wrapResult";
import { ParameterizedContext, Next } from "koa";

/**
 * 统一处理返回，改为{code,message,data}形式
 */
export const genResult = async (ctx: ParameterizedContext, next: Next) => {
    try {
        await next();
        if (ctx.status !== STATUS_CODE.OK && !ctx.body) {
            ctx.body = wrapResult(ctx.status, ctx.message);
        }
    } catch (err) {
        ctx.status = err.status;
        ctx.body = wrapResult(ctx.status, err.message);
    }
};
