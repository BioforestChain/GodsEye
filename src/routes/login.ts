import { STATUS_CODE } from "../helpers/common";
import { wrapResult } from "../helpers/wrapResult";
import { sign } from "../helpers/token";
import { Injectable } from "@bfchain/util";
import { ConfigHelper } from "../helpers/config/configHelper";
<<<<<<< HEAD
import { LogOpHelper } from "../helpers/logOpHelper";
=======
import md5 from "md5";
>>>>>>> download_api

/**
 * 登录
 */
@Injectable()
export class Login implements BFChainGodEyes.RouteInterface {
    private _userInfo = this.__configHelper.baseConfig.userInfo;
    constructor(private __configHelper: ConfigHelper, private __logOpHelper: LogOpHelper) {}
    execute = async (ctx: KoaContext) => {
        const body = ctx.request.body;
        const reqName: string = body.username;
        const reqPwd: string = body.password;
        const user = this.checkUser(reqName, reqPwd);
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

    /**
     * 验证用户账号密码
     *
     * @param reqName 账号
     * @param reqPwd 密码
     * @return 用户存在则返回用户信息，否则返回空
     */
    checkUser(reqName: string, reqPwd: string): BFChainGodEyes.UserInfo | null {
        for (const user of this._userInfo) {
            if (reqName !== user.user) {
                continue;
            }
            let pwd = user.password;
            if (md5(reqPwd) === pwd) {
                return user;
            }
        }
        return null;
    }
}
