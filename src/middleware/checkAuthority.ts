import { STATUS_CODE } from "../helpers/common";
import { wrapResult } from "../helpers/wrapResult";
import { ParameterizedContext, Next } from "koa";
import { decode } from "../helpers/token";
import { Injectable } from "@bfchain/util";

/**
 * 检查用户权限，在/api/admin/下的接口，只能是admin权限的用户才可以使用
 */
@Injectable()
export class CheckAuthority implements middlewareInterface {
    constructor() {}

    middleware = async (ctx: KoaContext, next: KoaNext) => {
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
}
