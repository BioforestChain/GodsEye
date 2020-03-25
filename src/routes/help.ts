import { ParameterizedContext } from "koa";
import { wrapResult } from "../helpers/wrapResult";
import { STATUS_CODE } from "../helpers/common";
import * as path from "path";

const allApi = require(path.join(process.cwd(), "/conf/api.json"));

/**
 * 获取帮助页面
 */
export const getHelp = async (ctx: ParameterizedContext) => {
    ctx.body = wrapResult(STATUS_CODE.OK, "", { status: 1, allApi: allApi });
};
