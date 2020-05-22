import { wrapResult } from "../helpers/wrapResult";
import { STATUS_CODE } from "../common";
import { Injectable } from "@bfchain/util";

/**
 * 登出
 */
@Injectable()
export class Logout implements BFChainGodEyes.RouteInterface {
    constructor() {}

    execute = async (ctx: KoaContext) => {
        ctx.cookies.set("jwt");
        ctx.body = wrapResult(STATUS_CODE.OK, "", { status: 1, msg: "logout success" });
    };
}
