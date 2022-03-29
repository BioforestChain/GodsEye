import * as jwt from "jsonwebtoken";
import { logger } from "../logger";
import { TOKEN_EXPIRES } from "../common";
import { Injectable } from "@bfchain/util";
import { CacheHelper } from "./cacheHelper";
import { CachePersistenceDB } from "../db/cachePersistenceDB";
export const secret = "godEyes"; //todo 放在配置文件里

/**
 * jwt生成token
 *
 * @param payLoad 用户信息作为生成token的输入
 * @return token
 */
export const sign = (payLoad: BFChainGodEyes.UserInfo) => {
    const token = jwt.sign(payLoad, secret, { expiresIn: TOKEN_EXPIRES });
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
        logger.error(`获取用户信息失败`);
        throw err;
    }
};

@Injectable()
export class InvalidTokenHelper {
    readonly INVALID_USERS_TOKEN = "INVALID_USERS_TOKEN";
    constructor(private _cacheHelper: CacheHelper, private _cachePersistenceDB: CachePersistenceDB) {}

    async get() {
        let data = this._cacheHelper.getData(this.INVALID_USERS_TOKEN);
        if (!data) {
            data = (await this._cachePersistenceDB.getInvalidTokensUids()) || {};
            this._cacheHelper.setCache(this.INVALID_USERS_TOKEN, {}); //下次就不会从db取了
        }
        return data;
    }

    async set(uid: string) {
        const data = await this.get();
        const now = new Date();
        //删除超过token有效时间的,既然token有效时间已过,也没必要记录该token是否失效了
        for (let uid in data) {
            const setTime = data[uid];
            if (setTime < new Date(now.getTime() - TOKEN_EXPIRES)) delete data[uid];
        }
        data[uid] = now;
        this._cacheHelper.setCache(this.INVALID_USERS_TOKEN, data);
        await this._cachePersistenceDB.saveInvalidTokensUids(data);
        logger.debug(`InvalidTokenHelper set:${uid},${data}`);
    }

    async del(uid: string) {
        const data = await this.get();
        if (!data[uid]) return;
        delete data[uid];
        this._cacheHelper.setCache(this.INVALID_USERS_TOKEN, data);
        await this._cachePersistenceDB.saveInvalidTokensUids(data);
        logger.debug(`InvalidTokenHelper del:${uid},${data}`);
    }
}
