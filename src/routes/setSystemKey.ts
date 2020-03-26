import * as util from "util";
import { wrapResult } from "../helpers/wrapResult";
import { STATUS_CODE } from "../helpers/common";
import { SetSystemKeyApi } from "../api/admin/setSystemKeyApi";
import { Injectable, Inject } from "@bfchain/util";

@Injectable()
export class SetSystemKey implements routeInterface {
    @Inject(SetSystemKeyApi)
    private __setSystemKeyApi!: SetSystemKeyApi;
    constructor() {}

    execute = async (ctx: KoaContext) => {
        try {
            const body = ctx.request.body;
            const systemKey: string = body.systemKey;
            const systemKeyNew: string = body.systemKeyNew;
            const respData = await this.__setSystemKeyApi.execute(systemKey, systemKeyNew);
            ctx.body = wrapResult(STATUS_CODE.OK, "", respData);
        } catch (e) {
            ctx.body = wrapResult(STATUS_CODE.OK, util.format(e.message));
        }
    };
}
