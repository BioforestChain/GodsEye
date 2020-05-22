import { STATUS_CODE } from "../common";
import { wrapResult } from "../helpers/wrapResult";
import { decodeByContext } from "../helpers/token";
import { Injectable } from "@bfchain/util";
import { logOpHelper } from "../helpers/logOpHelper";
import { SystemCmd } from "../helpers/systemCmd";

/**
 * 关机
 */
@Injectable()
export class ShutDown implements BFChainGodEyes.RouteInterface {
    constructor(private __systemCmd: SystemCmd) {}
    execute = async (ctx: KoaContext) => {
        const body = ctx.request.body;
        const password: string = body.password;
        const userInfo = decodeByContext(ctx);
        if (userInfo.password !== password) {
            throw new Error("wrong password");
        }
        const msg = this.__systemCmd.shutDown();
        logOpHelper.logOp(ctx, "关闭上帝之眼");
        ctx.body = wrapResult(STATUS_CODE.OK, "", {
            status: 1,
            msg,
        });
    };
}
