import { ParameterizedContext } from "koa";
import { STATUS_CODE } from "../helpers/common";
import { wrapResult } from "../helpers/wrapResult";
import { sign } from "../helpers/token";
import path = require("path");
const users: SystemTools.UserConfig = require(path.join(process.cwd(), "/conf/user.json"));

export const login = async (ctx: ParameterizedContext) => {
    let body = ctx.request.body;
    let reqName: string = body.username;
    let reqPwd: string = body.password;
    let userInfo = checkUser(reqName, reqPwd);
    if (!userInfo) {
        ctx.status = STATUS_CODE.BAD_REQUEST;
        ctx.body = wrapResult(ctx.status, "login fail");
        return;
    }
    const token = sign(userInfo);
    ctx.cookies.set("jwt", token);
    ctx.body = wrapResult(STATUS_CODE.OK, "login success", {
        user: userInfo.user,
        authority: userInfo.authority
    });
};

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