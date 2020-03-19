import { ParameterizedContext } from "koa";
import * as path from "path";
import KoaRouter from "koa-router";
import { sign, decode } from "./token";
const userMap = require(path.join(process.cwd(), "/conf/user.json"));

export class Router {
    _router: KoaRouter = new KoaRouter();
    constructor() {
    }

    initRouter() {
        this._router.get("/", async (ctx) => {
            ctx.status = 200;
            ctx.body = {
                msg: "Please enter your username and password to login."
            };
        }).post("/login", async (ctx) => {
            let query = ctx.query;
            let reqName: string = query.username;
            let reqPwd: string = query.password;
            let result = this.checkUser(reqName, reqPwd);
            if (!result.success) {
                ctx.status = 400;
                return ctx.body = {
                    success: false,
                    msg: result.message
                };
            }
            const token = sign(result);
            ctx.status = 200;
            ctx.body = {
                success: true,
                token,
                msg: result.message
            };
        }).get("/getData", async (ctx) => {
            let token = ctx.headers.authorization;
            let info = decode(token);
            ctx.status = 200;
            ctx.body = {
                data: { fuckyou: "fuckyou and behappy" },
                info
            };
        }).post("/postData", async (ctx) => {
            console.log(ctx.query);
            ctx.status = 200;
            ctx.body = {
                msg: "postData success"
            };
        })

        return this._router.routes();
    }

    checkUser(reqName: string, reqPwd: string): { success: boolean, message: string } {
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

}