import { ParameterizedContext } from "koa";
import * as path from "path";
import KoaRouter from "koa-router";
import { sign } from "./token";
const userMap = require(path.join(process.cwd(), "/conf/user.json"));

export const router: KoaRouter = new KoaRouter();
router.post("/api/login", async (ctx: ParameterizedContext) => {
    let query = ctx.query;
    let reqName: string = query.username;
    let reqPwd: string = query.password;
    let result = checkUser(reqName, reqPwd);
    if (!result.success) {
        ctx.status = 400;
        return ctx.body = {
            success: false,
            msg: result.message
        };
    }
    const token = sign(result);
    ctx.cookies.set("jwt", token);
    ctx.body = {
        success: true,
        msg: result.message
    };
}).get("/api/logout", async (ctx: ParameterizedContext) => {
    ctx.cookies.set("jwt");
    ctx.body = {
        msg: "logout success"
    };
}).get("/api/getData", async (ctx: ParameterizedContext) => {
    ctx.body = {
        data: { fuckyou: "fuckyou and behappy" }
    };
}).post("/api/postData", async (ctx: ParameterizedContext) => {
    ctx.body = {
        msg: "postData success"
    };
});

function checkUser(reqName: string, reqPwd: string): { success: boolean, message: string } {
    for (let name in userMap) {
        if (reqName !== name) {
            continue;
        }
        let pwd = userMap[name];
        if (reqPwd === pwd) {
            return { success: true, message: "Login success. Welcome: " + reqName }
        }
        return { success: false, message: "Login fail. Password wrong for: " + reqName }
    }
    return { success: false, message: "Login fail. There is no user: " + reqName };
}