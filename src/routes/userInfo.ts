import { wrapResult } from "../helpers/wrapResult";
import { STATUS_CODE } from "../helpers/common";
import { decode } from "../helpers/token";
import { Injectable } from "@bfchain/util";

/**
 * 获取用户信息
 */
@Injectable()
export class UserInfo implements BFChainGodEyes.RouteInterface {
    constructor() {}

    execute = async (ctx: KoaContext) => {
        const token = ctx.cookies.get("jwt");
        const userInfo = decode(token as string);
        ctx.body = wrapResult(STATUS_CODE.OK, "", {
            status: 1,
            user: userInfo.user,
            authority: userInfo.authority,
        });
    };
}
