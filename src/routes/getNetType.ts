import { STATUS_CODE } from "../helpers/common";
import { wrapResult } from "../helpers/wrapResult";
import { Injectable } from "@bfchain/util";
import { ConfigHelper } from "../helpers/config/configHelper";

/**
 * 获取网络类型
 */
@Injectable()
export class GetNetType implements BFChainGodEyes.RouteInterface {
    constructor(private __configHelper: ConfigHelper) {}
    execute = async (ctx: KoaContext) => {
        ctx.body = wrapResult(STATUS_CODE.OK, "", {
            status: 1,
            netType: this.__configHelper.netType,
        });
    };
}
