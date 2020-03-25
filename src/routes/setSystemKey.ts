import * as util from "util";
import { ParameterizedContext } from "koa";
import { wrapResult } from "../helpers/wrapResult";
import { STATUS_CODE } from "../helpers/common";
import { SetSystemKeyApi } from "../api/admin/setSystemKeyApi";
import { Injectable } from "@bfchain/util";

@Injectable()
export class SetSystemKey {
    constructor(private setSystemKeyApi: SetSystemKeyApi) {}
    setSystemKey = async (ctx: ParameterizedContext) => {
        try {
            const body = ctx.request.body;
            const systemKey: string = body.systemKey;
            const systemKeyNew: string = body.systemKeyNew;
            const respData = await this.setSystemKeyApi.setSystemKey(systemKey, systemKeyNew);
            ctx.body = wrapResult(STATUS_CODE.OK, "", respData);
        } catch (e) {
            ctx.body = wrapResult(STATUS_CODE.OK, util.format(e.message));
        }
    };
}
