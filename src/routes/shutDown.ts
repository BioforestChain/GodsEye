import { STATUS_CODE } from "../helpers/common";
import { wrapResult } from "../helpers/wrapResult";
import { decodeByContext } from "../helpers/token";
import { Injectable } from "@bfchain/util";
import { LogOpHelper } from "../helpers/logOpHelper";
import { SystemCmd } from "../helpers/systemCmd";

/**
 * 关机
 */
@Injectable()
export class ShutDown implements BFChainGodEyes.RouteInterface {
    constructor(private __logOpHelper: LogOpHelper, private __systemCmd: SystemCmd) {}
    execute = async (ctx: KoaContext) => {
        const body = ctx.request.body;
        const password: string = body.password;
        const userInfo = decodeByContext(ctx);
        if (userInfo.password !== password) {
            throw new Error("wrong password");
        }
        this.__systemCmd.shutDown();
        this.__logOpHelper.logOp(ctx, "关机");
        ctx.body = wrapResult(STATUS_CODE.OK, "", {
            status: 1,
            msg: "GodEyes will shutDown in 60 seconds",
        });
    };
}
