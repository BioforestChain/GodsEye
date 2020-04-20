import { wrapResult } from "../helpers/wrapResult";
import { STATUS_CODE } from "../helpers/common";
import { Injectable } from "@bfchain/util";
import { ConfigHelper } from "../helpers/config/configHelper";

/**
 * 获取帮助页面
 */
@Injectable()
export class Help implements BFChainGodEyes.RouteInterface {
    constructor(private configHelper: ConfigHelper) {}

    execute = async (ctx: KoaContext) => {
        ctx.body = wrapResult(STATUS_CODE.OK, "", { status: 1, allApi: this.configHelper.apiPath });
    };
}
