import koaJwt from "koa-jwt";
import { secret } from "../helpers/token";
import { Injectable } from "@bfchain/util";

/**
 * koa-jwt验证用户token，用cookie的形式
 */
@Injectable()
export class CheckToken implements middlewareInterface {
    constructor() {}

    middleware = koaJwt({ secret: secret, cookie: "jwt" }).unless({
        path: [/^(?!\/api\/)/, /^\/api\/help/, /^\/api\/login/],
    });
}
