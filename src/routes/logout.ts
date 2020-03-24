import { ParameterizedContext } from "koa";
import { wrapResult } from "../helpers/wrapResult";
import { STATUS_CODE } from "../helpers/common";

export const logout = async (ctx: ParameterizedContext) => {
    ctx.cookies.set("jwt");
    ctx.body = wrapResult(STATUS_CODE.OK, "logout success");
};
