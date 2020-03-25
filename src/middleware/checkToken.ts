import koaJwt from "koa-jwt";
import { secret } from "../helpers/token";

/**
 * koa-jwt验证用户token，用cookie的形式
 */
export const checkToken = koaJwt({ secret: secret, cookie: "jwt" }).unless({
    path: [/^(?!\/api\/)/, /^\/api\/help/, /^\/api\/login/],
});
