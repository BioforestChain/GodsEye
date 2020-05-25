import { STATUS_CODE } from "../common";
import { wrapResult } from "../helpers/wrapResult";
import { sign } from "../helpers/token";
import { Injectable } from "@bfchain/util";
import { LogOpHelper } from "../helpers/logOpHelper";
import { UserHelper } from "../helpers/userHelper";
import { logger } from "../logger";

/**
 * 登录
 */
@Injectable()
export class Login {
    constructor(private __userHelper: UserHelper, private __logOpHelper: LogOpHelper) {}
    execute = async (ctx: KoaContext) => {
        const body = ctx.request.body;
        const reqName: string = body.username;
        const reqPwd: string = body.password;
        const user = await this.__userHelper
            .checkUser({ user: reqName, password: reqPwd })
            .catch(e => {
                logger.info(e);
                throw "user authentication failed";
            });
        if (!user) {
            throw new Error("login fail");
        }
        const token = sign(user);
        ctx.cookies.set("jwt", token);
        this.__logOpHelper.loginMessage(user.name);
        ctx.body = wrapResult(STATUS_CODE.OK, "", {
            status: 1,
            msg: "login success",
            user: user.user,
            authority: user.authority,
        });
    };

    // /**
    //  * 验证用户账号密码
    //  *
    //  * @param reqName 账号
    //  * @param reqPwd 密码
    //  * @return 用户存在则返回用户信息，否则返回空
    //  */
    // checkUser(reqName: string, reqPwd: string): BFChainGodEyes.UserInfo | null {
    //     for (const user of this._userInfo) {
    //         if (reqName !== user.user) {
    //             continue;
    //         }
    //         let pwd = user.password;
    //         if (reqPwd === md5(pwd)) {
    //             return user;
    //         }
    //     }
    //     return null;
    // }
}
