import { ParameterizedContext } from "koa";
import { wrapResult } from "../helpers/wrapResult";
import { STATUS_CODE } from "../helpers/common";
import * as util from "util";
import { SetSystemKeyApi } from "../api/admin/setSystemKeyApi";
import { Resolve } from "@bfchain/util";
import { helper } from "../helpers/moduleMap";

/**
 * 设置矿机密码
 */
export const setSystemKey = async (ctx: ParameterizedContext) => {
    try {
        const body = ctx.request.body;
        const systemKey: string = body.systemKey;
        const systemKeyNew: string = body.systemKeyNew;
        const api = Resolve(SetSystemKeyApi, helper.moduleMap);
        const respData = await api.setSystemKey(systemKey, systemKeyNew);
        ctx.body = wrapResult(STATUS_CODE.OK, "", respData);
    } catch (e) {
        ctx.body = wrapResult(STATUS_CODE.OK, util.format(e.message));
    }
};
