import { STATUS_CODE } from "../helpers/common";
import { wrapResult } from "../helpers/wrapResult";
import { ParameterizedContext, Next } from "koa";
import { Injectable } from "@bfchain/util";

/**
 * 统一处理返回，改为{code,message,data}形式
 */
@Injectable()
export class GenResult implements middlewareInterface {
    constructor() {}

    middleware = async (ctx: KoaContext, next: KoaNext) => {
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
}
