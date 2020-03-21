import { ParameterizedContext } from "koa";
// @ts-ignore
import { minify } from 'html-minifier';
import * as path from "path";
import KoaRouter from "koa-router";
import { sign, decode } from "./token";
import * as util from "util";
import * as fs from "fs";
import { setSystemDelegateMulti } from "./setSystemDelegateMulti";
import { unsetSystemDelegateMulti } from "./unsetSystemDelegateMulti";
import { setSystemKey } from "./setSystemKey";

const users: SystemTools.UserConfig = require(path.join(process.cwd(), "/conf/user.json"));
const allApi = require((path.join(process.cwd(), "/conf/api.json")));
const env = process.env.NODE_ENV || "development";
let indexHtml: string = minify(`
        <!DOCTYPE html>
        <html lang="zh-cmn-Hans">
        <head>
          <meta charset="utf-8">
          <title>god eyes</title>
          <base href="/">
          <meta name="viewport" content="viewport-fit=cover, width=device-width, initial-scale=1.0, minimum-scale=1.0, maximum-scale=1.0, user-scalable=no" />
          <link rel="icon" type="image/x-icon" href="assets/icon/favicon.ico" />
        </head>
        <script>
          // to fix some package like protobuf.js global is not defined
          global = self;
          globalThis = self;
        
          // to fix angular@8.1.2 ngDevMode is not defined
          var ngDevMode = false;
          var ngI18nClosureMode = false;
        
          // to fix angular not match typescript@3.6
          var __importDefault = (this && this.__importDefault) || function(mod) { return (mod && mod.__esModule) ? mod : { default: mod } };
        </script>
        <body>
          <app></app>
          <script src="//localhost:7000/polyfills.bundle.js"></script>
          <script src="//localhost:7000/main.bundle.js"></script>
        </body>
        </html>
    `, {
        caseSensitive: true,
        collapseWhitespace: true
    });
if (env !== "development") {
    let indexHtmlPath = path.join(process.cwd(), "/build/client/index.html");
    indexHtml = fs.readFileSync(indexHtmlPath).toString();
}

export const router: KoaRouter = new KoaRouter();
router.get(/^(?!\/api\/)/, async (ctx: ParameterizedContext) => {
    ctx.set('Cache-Control', 'no-cache, no-store, must-revalidate');
    ctx.type = 'text/html';
    ctx.body = indexHtml;
}).get("/api/help", async (ctx: ParameterizedContext) => {
    ctx.body = allApi;
}).post("/api/login", async (ctx: ParameterizedContext) => {
    let body = ctx.request.body;
    let reqName: string = body.username;
    let reqPwd: string = body.password;
    let userInfo = checkUser(reqName, reqPwd);
    if (!userInfo) {
        ctx.status = 400;
        return ctx.body = {
            msg: "login fail"
        };
    }
    const token = sign(userInfo);
    ctx.cookies.set("jwt", token);
    ctx.body = {
        user: userInfo.user,
        authority: userInfo.authority
    };
}).get("/api/logout", async (ctx: ParameterizedContext) => {
    ctx.cookies.set("jwt");
    ctx.body = {
        msg: "logout success"
    };
}).get("/api/userInfo", async (ctx: ParameterizedContext) => {
    let token = ctx.cookies.get("jwt");
    let userInfo = decode(token as string);
    ctx.body = {
        user: userInfo.user,
        authority: userInfo.authority
    };
}).post("/api/user/setSystemDelegateMutli", async (ctx: ParameterizedContext) => {
    try {
        let result = await setSystemDelegateMulti.setSystemDelegate();
        ctx.body = {
            msg: result
        };
    } catch (e) {
        ctx.status = 400;
        ctx.body = {
            msg: util.format(e.message)
        };
    }
}).post("/api/user/unsetSystemDelegateMutli", async (ctx: ParameterizedContext) => {
    try {
        let result = await unsetSystemDelegateMulti.unsetSystemDelegate();
        ctx.body = {
            msg: result
        };
    } catch (e) {
        ctx.status = 400;
        ctx.body = {
            msg: util.format(e.message)
        };
    }
}).post("/api/admin/setSystemKey", async (ctx: ParameterizedContext) => {
    try {
        let body = ctx.request.body;
        let systemKey: string = body.systemKey;
        let systemKeyNew: string = body.systemKeyNew;
        let result = await setSystemKey.setSystemKey(systemKey, systemKeyNew);
        ctx.body = {
            msg: result
        };
    } catch (e) {
        ctx.status = 400;
        ctx.body = {
            msg: util.format(e.message)
        };
    }
});

function checkUser(reqName: string, reqPwd: string): SystemTools.UserInfo | null {
    for (const user of users) {
        if (reqName !== user.user) {
            continue;
        }
        let pwd = user.password;
        if (reqPwd === pwd) {
            return user;
        }
    }
    return null;
}