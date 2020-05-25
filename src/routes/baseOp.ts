import { STATUS_CODE } from "../common";
import { wrapResult } from "../helpers/wrapResult";
import { sign, decodeByContext, decode } from "../helpers/user/token";
import { Injectable, bindThis } from "@bfchain/util";
import { LogOpHelper } from "../helpers/logOpHelper";
import { UserHelper } from "../helpers/user/userHelper";
import { SystemCmd } from "../helpers/systemCmd";
import { configHelper } from "../helpers/config/configHelper";
import * as path from "path";
import * as fs from "fs";
import { logger } from "../logger";

// 环境
const args = process.argv.slice(1);
const serve = args.some(val => val === "--serve");

let indexHtml: string;
if (serve) {
    indexHtml = `
        <!DOCTYPE html>
        <html lang="zh-cmn-Hans">
        <head>
          <meta charset="utf-8">
          <title>上帝之眼</title>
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
          <script src="http://localhost:3001/polyfills.bundle.js"></script>
          <script src="http://localhost:3001/main.bundle.js"></script>
        </body>
        </html>
    `;
} else {
    const indexHtmlPath = path.join(__dirname, "../../client/index.html");
    indexHtml = fs.readFileSync(indexHtmlPath).toString();
}

@Injectable()
export class BaseOp {
    constructor(
        private __userHelper: UserHelper,
        private __systemCmd: SystemCmd,
        private __logOpHelper: LogOpHelper,
    ) {}

    /**
     * 返回默认页面
     */
    @bindThis
    default(ctx: KoaContext) {
        ctx.set("Cache-Control", "no-cache, no-store, must-revalidate");
        ctx.type = "text/html";
        ctx.body = indexHtml;
    }

    /**
     * 登录
     */
    @bindThis
    async login(ctx: KoaContext) {
        const body = ctx.request.body;
        const reqName: string = body.username;
        const reqPwd: string = body.password;
        const user = await this.__userHelper
            .checkUser({ user: reqName, password: reqPwd })
            .catch(e => {
                logger.info(e);
                throw "user authentication failed";
            });
        if (!user) {
            throw new Error("login fail");
        }
        const token = sign(user);
        ctx.cookies.set("jwt", token);
        this.__logOpHelper.loginMessage(user.name);
        ctx.body = wrapResult(STATUS_CODE.OK, "", {
            status: 1,
            msg: "login success",
            user: user.user,
            authority: user.authority,
        });
    }

    /**
     * 登出
     */
    @bindThis
    logout(ctx: KoaContext) {
        ctx.cookies.set("jwt");
        ctx.body = wrapResult(STATUS_CODE.OK, "", { status: 1, msg: "logout success" });
    }

    /**
     * 获取网络类型
     */
    @bindThis
    getNetType(ctx: KoaContext) {
        ctx.body = wrapResult(STATUS_CODE.OK, "", {
            status: 1,
            netType: configHelper.netType,
        });
    }

    /**
     * 获取帮助页面
     */
    @bindThis
    help(ctx: KoaContext) {
        ctx.body = wrapResult(STATUS_CODE.OK, "", {
            status: 1,
            allApi: configHelper.apiPath,
        });
    }

    /**
     * 关机
     */
    @bindThis
    shutDown(ctx: KoaContext) {
        const body = ctx.request.body;
        const password: string = body.password;
        const userInfo = decodeByContext(ctx);
        if (userInfo.password !== password) {
            throw new Error("wrong password");
        }
        const msg = this.__systemCmd.shutDown();
        this.__logOpHelper.logOp(ctx, "关闭上帝之眼");
        ctx.body = wrapResult(STATUS_CODE.OK, "", {
            status: 1,
            msg,
        });
    }

    /**
     * 取消关机
     */
    @bindThis
    cancelShutDown(ctx: KoaContext) {
        const msg = this.__systemCmd.cancelShutDown();
        this.__logOpHelper.logOp(ctx, "取消关闭上帝之眼");
        ctx.body = wrapResult(STATUS_CODE.OK, "", {
            status: 1,
            msg,
        });
    }

    /**
     * 获取用户信息
     */
    @bindThis
    userInfo(ctx: KoaContext) {
        const token = ctx.cookies.get("jwt");
        const userInfo = decode(token as string);
        ctx.body = wrapResult(STATUS_CODE.OK, "", {
            status: 1,
            user: userInfo.user,
            authority: userInfo.authority,
        });
    }
}
