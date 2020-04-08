import { STATUS_CODE } from "../helpers/common";
import { wrapResult } from "../helpers/wrapResult";
import { decodeByContext } from "../helpers/token";
import { Injectable } from "@bfchain/util";
import { LogOpHelper } from "../helpers/logOpHelper";
import { SystemCmd } from "../helpers/systemCmd";

/**
 * 取消关机
 */
@Injectable()
export class CancelShutDown implements BFChainGodEyes.RouteInterface {
    constructor(private __logOpHelper: LogOpHelper, private __systemCmd: SystemCmd) {}
    execute = async (ctx: KoaContext) => {
        this.__systemCmd.cancelShutDown();
        this.__logOpHelper.logOp(ctx, "取消关机");
        ctx.body = wrapResult(STATUS_CODE.OK, "", {
            status: 1,
            msg: "GodEyes cancel shutDown",
        });
    };
}
