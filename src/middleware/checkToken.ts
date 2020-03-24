import koaJwt from "koa-jwt";
import { secret } from "../helpers/token";

export const checkToken = koaJwt({ secret: secret, cookie: "jwt" }).unless({
    path: [/^(?!\/api\/)/, /^\/api\/help/, /^\/api\/login/],
});
