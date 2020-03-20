import * as jwt from "jsonwebtoken";
export const secret = "godEyes";

export const sign = (payLoad: SystemTools.UserInfo) => {
    const token = jwt.sign(payLoad, secret, { expiresIn: 3600 });
    return token;
};

export const decode = (token: string) => {
    const payLoad = jwt.decode(token);
    return payLoad as SystemTools.UserInfo;
};

