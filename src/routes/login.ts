import { ParameterizedContext } from "koa";
import { STATUS_CODE } from "../helpers/common";
import { wrapResult } from "../helpers/wrapResult";
import { sign } from "../helpers/token";
import * as path from "path";
const baseConfig: SystemTools.BaseConfig = require(path.join(
    process.cwd(),
    "/conf/baseConfig.json",
));
const userInfo = baseConfig.userInfo;

/**
 * 登录
 */
export const login = async (ctx: ParameterizedContext) => {
    const body = ctx.request.body;
    const reqName: string = body.username;
    const reqPwd: string = body.password;
    const user = checkUser(reqName, reqPwd);
    if (!user) {
        ctx.body = wrapResult(STATUS_CODE.OK, "login fail");
        return;
    }
    const token = sign(user);
    ctx.cookies.set("jwt", token);
    ctx.body = wrapResult(STATUS_CODE.OK, "", {
        status: 1,
        msg: "login success",
        user: user.user,
        authority: user.authority,
    });
};

/**
 * 验证用户账号密码
 *
 * @param reqName 账号
 * @param reqPwd 密码
 * @return 用户存在则返回用户信息，否则返回空
 */
function checkUser(reqName: string, reqPwd: string): SystemTools.UserInfo | null {
    for (const user of userInfo) {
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
