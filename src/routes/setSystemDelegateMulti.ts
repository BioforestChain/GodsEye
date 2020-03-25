import { ParameterizedContext } from "koa";
import { wrapResult } from "../helpers/wrapResult";
import { STATUS_CODE } from "../helpers/common";
import * as util from "util";
import { Resolve } from "@bfchain/util";
import { SetSystemDelegateMultiApi } from "../api/user/setSystemDelegateMultiApi";
import { helper } from "../helpers/moduleMap";

export const setSystemDelegate = async (ctx: ParameterizedContext) => {
    try {
        const api = Resolve(SetSystemDelegateMultiApi, helper.moduleMap);
        const resp = await api.setSystemDelegate();
        ctx.body = wrapResult(STATUS_CODE.OK, resp.msg, resp.data);
    } catch (e) {
        ctx.body = wrapResult(STATUS_CODE.OK, util.format(e.message));
    }
};
