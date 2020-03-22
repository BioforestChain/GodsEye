import { ParameterizedContext } from "koa";
import { wrapResult } from "../helpers/wrapResult";
import { STATUS_CODE } from "../helpers/common";
import { decode } from "../helpers/token";

export const getUserInfo = async (ctx: ParameterizedContext) => {
    let token = ctx.cookies.get("jwt");
    let userInfo = decode(token as string);
    ctx.body = wrapResult(STATUS_CODE.OK, "", {
        user: userInfo.user,
        authority: userInfo.authority
    });
};