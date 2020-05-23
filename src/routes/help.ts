import { wrapResult } from "../helpers/wrapResult";
import { STATUS_CODE } from "../common";
import { Injectable } from "@bfchain/util";
import { configHelper } from "../helpers/config/configHelper";

/**
 * 获取帮助页面
 */
@Injectable()
export class Help implements BFChainGodEyes.RouteInterface {
    constructor() {}

    execute = async (ctx: KoaContext) => {
        ctx.body = wrapResult(STATUS_CODE.OK, "", {
            status: 1,
            allApi: configHelper.apiPath,
        });
    };
}
