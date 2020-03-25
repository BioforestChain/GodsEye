import { ParameterizedContext } from "koa";
import { wrapResult } from "../helpers/wrapResult";
import { STATUS_CODE } from "../helpers/common";
import * as util from "util";
import { Resolve } from "@bfchain/util";
import { UnsetSystemDelegateMultiApi } from "../api/user/unsetSystemDelegateMultiApi";
import { helper } from "../helpers/moduleMap";

export const unsetSystemDelegate = async (ctx: ParameterizedContext) => {
    try {
        const api = Resolve(UnsetSystemDelegateMultiApi, helper.moduleMap);
        const resp = await api.unsetSystemDelegate();
        ctx.body = wrapResult(STATUS_CODE.OK, resp.msg, resp.data);
    } catch (e) {
        ctx.body = wrapResult(STATUS_CODE.OK, util.format(e.message));
    }
};
