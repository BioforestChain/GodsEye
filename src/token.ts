import * as jwt from "jsonwebtoken";
export const secret = "godEyes";

export const sign = (payLoad: string | Buffer | object) => {
    const token = jwt.sign(payLoad, secret, { expiresIn: 3600 });
    return token;
};

export const decode = (token: string) => {
    const payLoad = jwt.decode(token);
    return payLoad;
};

