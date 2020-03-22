import { ParameterizedContext } from "koa";
import { wrapResult } from "../helpers/wrapResult";
import { STATUS_CODE } from "../helpers/common";
import path = require("path");

const allApi = require((path.join(process.cwd(), "/conf/api.json")));

export const getHelp = async (ctx: ParameterizedContext) => {
    ctx.body = wrapResult(STATUS_CODE.OK, "", allApi);
};