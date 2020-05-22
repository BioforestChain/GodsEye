import { STATUS_CODE } from "../common";
import { wrapResult } from "../helpers/wrapResult";
import { Injectable } from "@bfchain/util";
import { configHelper } from "../helpers/config/configHelper";

/**
 * 获取网络类型
 */
@Injectable()
export class GetNetType implements BFChainGodEyes.RouteInterface {
    constructor() {}
    execute = async (ctx: KoaContext) => {
        ctx.body = wrapResult(STATUS_CODE.OK, "", {
            status: 1,
            netType: configHelper.netType,
        });
    };
}
