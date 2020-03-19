import "./helpers/types";

export * from "./helpers";
export * from "./initIpAndSecrets";
export * from "./setSystemDelegateMutli";
export * from "./unsetSystemDelegateMutli";
export * from "./setSystemKey";
import Koa from "koa";
import koaJwt from "koa-jwt";
import { secret } from "./token";

import { Router } from "./router";

const app = new Koa();
const router = new Router();

app.use(async (ctx, next) => {
    return next().catch((err) => {
        if (401 === err.status) {
            ctx.status = 401;
            ctx.body = "Protected resource, use Authoriaztion header to get access";
        }
        else {
            throw err;
        }
    });
});

app.use(koaJwt({
    secret: secret
}).unless({
    path: [/^\/login/]
}));

app.use(router.initRouter());

app.listen(3000, () => {
    console.log("http://127.0.0.1:3000");
});
