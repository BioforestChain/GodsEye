import { STATUS_CODE } from "../helpers/common";
import { wrapResult } from "../helpers/wrapResult";
import { Injectable } from "@bfchain/util";
import * as util from "util";
import { logger } from "../logger";

/**
 * 统一处理返回，改为{code,message,data}形式
 */
@Injectable()
export class GenResult implements BFChainGodEyes.MiddlewareInterface {
    constructor() {}

    middleware = async (ctx: KoaContext, next: KoaNext) => {
        try {
            await next();
            if (ctx.status !== STATUS_CODE.OK && !ctx.body) {
                ctx.body = wrapResult(ctx.status, ctx.message);
            }
        } catch (e) {
            logger.error(e.message || e);
            if (e.status || ctx.status !== STATUS_CODE.OK) {
                ctx.status = e.status;
                ctx.body = wrapResult(ctx.status, e.message || e);
            } else {
                ctx.body = wrapResult(STATUS_CODE.OK, "", {
                    status: 0,
                    msg: util.format(e.message || e),
                });
            }
        }
    };
}
