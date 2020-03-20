import { ParameterizedContext } from "koa";
import * as path from "path";
import KoaRouter from "koa-router";
import { sign, decode } from "./token";
import * as util from "util";
import { setSystemDelegateMulti } from "./setSystemDelegateMulti";
import { unsetSystemDelegateMulti } from "./unsetSystemDelegateMulti";
import { setSystemKey } from "./setSystemKey";
const users: SystemTools.UserConfig = require(path.join(process.cwd(), "/conf/user.json"));
const allApi = require((path.join(process.cwd(), "/conf/api.json")));

export const router: KoaRouter = new KoaRouter();
router.get("/", async (ctx: ParameterizedContext) => {
    ctx.redirect("/index.html");
}).get("/api/help", async (ctx: ParameterizedContext) => {
    ctx.body = allApi;
}).get("/api/login", async (ctx: ParameterizedContext) => {
    let query = ctx.query;
    let reqName: string = query.username;
    let reqPwd: string = query.password;
    let userInfo = checkUser(reqName, reqPwd);
    if (!userInfo) {
        ctx.status = 400;
        return ctx.body = {
            success: false
        };
    }
    const token = sign(userInfo);
    ctx.cookies.set("jwt", token);
    ctx.body = {
        success: true,
    };
}).get("/api/logout", async (ctx: ParameterizedContext) => {
    ctx.cookies.set("jwt");
    ctx.body = {
        msg: "logout success"
    };
}).get("/api/getUserInfo", async (ctx: ParameterizedContext) => {
    let token = ctx.cookies.get("jwt");
    let userInfo = decode(token as string);
    ctx.body = {
        userInfo
    };
}).get("/api/user/setSystemDelegateMutli", async (ctx: ParameterizedContext) => {
    try {
        let result = await setSystemDelegateMulti.setSystemDelegate();
        ctx.body = {
            msg: result
        };
    }
    catch (e) {
        ctx.status = 400;
        ctx.body = {
            msg: util.format(e.message)
        };
    }
}).get("/api/user/unsetSystemDelegateMutli", async (ctx: ParameterizedContext) => {
    try {
        let result = await unsetSystemDelegateMulti.unsetSystemDelegate();
        ctx.body = {
            msg: result
        };
    }
    catch (e) {
        ctx.status = 400;
        ctx.body = {
            msg: util.format(e.message)
        };
    }
}).get("/api/admin/setSystemKey", async (ctx: ParameterizedContext) => {
    try {
        let token = ctx.cookies.get("jwt");
        let userInfo = decode(token as string);
        if (userInfo.authority !== "admin") {
            ctx.status = 400;
            return ctx.body = {
                msg: "permission denied"
            };
        }
        let query = ctx.query;
        let systemKey: string = query.systemKey;
        let systemKeyNew: string = query.systemKeyNew;
        let result = await setSystemKey.setSystemKey(systemKey, systemKeyNew);
        ctx.body = {
            msg: result
        };
    }
    catch (e) {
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