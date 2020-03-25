import { ParameterizedContext } from "koa";
import { wrapResult } from "../helpers/wrapResult";
import { STATUS_CODE } from "../helpers/common";
import { decode } from "../helpers/token";

/**
 * 获取用户信息
 */
export const getUserInfo = async (ctx: ParameterizedContext) => {
    const token = ctx.cookies.get("jwt");
    const userInfo = decode(token as string);
    ctx.body = wrapResult(STATUS_CODE.OK, "", {
        status: 1,
        user: userInfo.user,
        authority: userInfo.authority,
    });
};
