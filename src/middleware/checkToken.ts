import koaJwt from "koa-jwt";
import { secret } from "../helpers/user/token";
import { Injectable } from "@bfchain/util";

/**
 * koa-jwt验证用户token，用cookie的形式
 */
@Injectable()
export class CheckToken implements BFChainGodEyes.MiddlewareInterface {
    constructor() {}

    middleware = koaJwt({ secret: secret, cookie: "jwt" }).unless({
        path: [
            /^(?!\/api\/)/,
            /^\/api\/help/,
            /^\/api\/login/,
            /^\/api\/getNetType/,
            /^\/api\/version/,
            /^\/api\/package/,
        ],
    });
}
