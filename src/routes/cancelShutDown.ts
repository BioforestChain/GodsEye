import { STATUS_CODE } from "../common";
import { wrapResult } from "../helpers/wrapResult";
import { Injectable } from "@bfchain/util";
import { logOpHelper } from "../helpers/logOpHelper";
import { SystemCmd } from "../helpers/systemCmd";

/**
 * 取消关机
 */
@Injectable()
export class CancelShutDown implements BFChainGodEyes.RouteInterface {
    constructor(private __systemCmd: SystemCmd) {}
    execute = async (ctx: KoaContext) => {
        const msg = this.__systemCmd.cancelShutDown();
        logOpHelper.logOp(ctx, "取消关闭上帝之眼");
        ctx.body = wrapResult(STATUS_CODE.OK, "", {
            status: 1,
            msg,
        });
    };
}
