import { wrapResult } from "../helpers/wrapResult";
import { STATUS_CODE } from "../helpers/common";
import { SetSystemKeyApi } from "../api/admin/setSystemKeyApi";
import { Injectable } from "@bfchain/util";

@Injectable()
export class SetSystemKey implements routeInterface {
    constructor(private __setSystemKeyApi: SetSystemKeyApi) {}

    execute = async (ctx: KoaContext) => {
        const body = ctx.request.body;
        const systemKey: string = body.systemKey;
        const systemKeyNew: string = body.systemKeyNew;
        const respData = await this.__setSystemKeyApi.execute(systemKey, systemKeyNew);
        ctx.body = wrapResult(STATUS_CODE.OK, "", respData);
    };
}
