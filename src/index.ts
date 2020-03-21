import "./helpers/types";

export * from "./helpers";
export * from "./initIpAndSecrets";
export * from "./setSystemDelegateMulti";
export * from "./unsetSystemDelegateMulti";
export * from "./setSystemKey";
import Koa from "koa";
import serve from 'koa-static'
import * as path from "path";
import koaJwt from "koa-jwt";
import bodyparser from "koa-bodyparser";
import { secret } from "./token";
import { router } from "./router";

const app = new Koa();

app.use(serve(path.resolve(__dirname, '../client')));

// app.use(async (ctx, next) => {
//     try {
//         await next();
//         if (ctx.status === 404) {
//             ctx.redirect("/index.html");
//             return;
//         }
//     }
//     catch (err) {
//         if (401 === err.status) {
//             ctx.status = 401;
//             ctx.body = "Protected resource, use Authoriaztion header to get access";
//             ctx.redirect("/index.html");
//         }
//         else {
//             throw err;
//         }
//     };
// });

app.use(koaJwt({
    secret: secret,
    cookie: "jwt"
}).unless({
    path: [/^\/api\/help/, /^\/api\/login/]
}));

app.use(bodyparser());
app.use(router.routes());
app.use(router.allowedMethods());

app.listen(3000, () => {
    console.log("http://127.0.0.1:3000");
});
