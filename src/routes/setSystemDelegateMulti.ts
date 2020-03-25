import { ParameterizedContext } from "koa";
import { wrapResult } from "../helpers/wrapResult";
import { STATUS_CODE } from "../helpers/common";
import * as util from "util";
import { Resolve } from "@bfchain/util";
import { SetSystemDelegateMultiApi } from "../api/user/setSystemDelegateMultiApi";
import { helper } from "../helpers/moduleMap";

/**
 * 绑定受托人
 */
export const setSystemDelegate = async (ctx: ParameterizedContext) => {
    try {
        const api = Resolve(SetSystemDelegateMultiApi, helper.moduleMap);
        const respData = await api.setSystemDelegate();
        ctx.body = wrapResult(STATUS_CODE.OK, "", respData);
    } catch (e) {
        ctx.body = wrapResult(STATUS_CODE.OK, util.format(e.message));
    }
};
