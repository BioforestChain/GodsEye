import * as jwt from "jsonwebtoken";
import { logger } from "../../logger";
export const secret = "godEyes";

/**
 * jwt生成token
 *
 * @param payLoad 用户信息作为生成token的输入
 * @return token
 */
export const sign = (payLoad: BFChainGodEyes.UserInfo) => {
    const token = jwt.sign(payLoad, secret, { expiresIn: 3600 });
    return token;
};

/**
 * jwt解码获得用户信息
 *
 * @param token 用户token
 * @return 用户信息
 */
export const decode = (token: string) => {
    const payLoad = jwt.decode(token);
    return payLoad as BFChainGodEyes.UserInfo;
};

/**
 * 根据上下文获取用户信息
 *
 * @param ctx koa上下文
 * @return 用户信息
 */
export const decodeByContext = (ctx: KoaContext) => {
    try {
        const token = ctx.cookies.get("jwt");
        const userInfo = decode(token as string);
        return userInfo as BFChainGodEyes.UserInfo;
    } catch (err) {
        logger.printLog(`获取用户信息失败`);
        throw err;
    }
};
