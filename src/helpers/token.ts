import * as jwt from "jsonwebtoken";
export const secret = "godEyes";

/**
 * jwt生成token
 *
 * @param payLoad 用户信息作为生成token的输入
 * @return token
 */
export const sign = (payLoad: SystemTools.UserInfo) => {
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
    return payLoad as SystemTools.UserInfo;
};
