import "./helpers/types";

export * from "./helpers";
export * from "./initIpAndSecrets";
export * from "./setSystemDelegateMulti";
export * from "./unsetSystemDelegateMulti";
export * from "./setSystemKey";
import Koa from "koa";
import serve from 'koa-static';
import * as path from "path";
import koaJwt from "koa-jwt";
import bodyparser from "koa-bodyparser";
import { secret, decode } from "./token";
import { router } from "./router";
import { wrapResult } from "./wrapResult";
import { STATUS_CODE } from "./helpers/common";

const app = new Koa();

app.use(serve(path.resolve(__dirname, '../client')));

app.use(async (ctx, next) => {
    try {
        await next();
        if (ctx.status !== STATUS_CODE.OK && !ctx.body) {
            ctx.body = wrapResult(ctx.status, ctx.message);
        }
    }
    catch (err) {
        ctx.status = err.status;
        ctx.body = wrapResult(ctx.status, err.message);
    };
});

app.use(bodyparser());

app.use(koaJwt({
    secret: secret,
    cookie: "jwt"
}).unless({
    path: [/^(?!\/api\/)/, /^\/api\/help/, /^\/api\/login/]
}));

app.use(async (ctx, next) => {
    if (/^\/api\/admin\//.test(ctx.url)) {
        let token = ctx.cookies.get("jwt");
        let userInfo = decode(token as string);
        if (userInfo.authority !== "admin") {
            ctx.status = STATUS_CODE.PERMISSION_DINIED;
            return ctx.body = wrapResult(ctx.status, "permission denied");
        }
    }
    await next();
});

app.use(router.routes());
app.use(router.allowedMethods());

app.listen(3000, () => {
    console.log("http://127.0.0.1:3000");
});


