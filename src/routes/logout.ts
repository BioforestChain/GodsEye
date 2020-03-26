import { ParameterizedContext } from "koa";
import { wrapResult } from "../helpers/wrapResult";
import { STATUS_CODE } from "../helpers/common";

/**
 * 登出
 */
export const logout = async (ctx: ParameterizedContext) => {
    ctx.cookies.set("jwt");
    ctx.body = wrapResult(STATUS_CODE.OK, "", { status: 1, msg: "logout success" });
};
