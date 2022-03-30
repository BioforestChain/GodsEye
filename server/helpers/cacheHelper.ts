import { Injectable } from "@bfchain/util";
class CachePoint<T> {
    private _data: T | undefined;
    private _expirationTime: Date | undefined;
    constructor() {}

    /**
     * 过期时间
     */
    get expirationTime() {
        return this._expirationTime;
    }

    /**
     * 如果有过期时间,并且当前已过期,则删除数据
     */
    get data() {
        if (this.expirationTime && new Date() > this.expirationTime) this._data = undefined;
        return this._data;
    }

    /**
     * 初始化
     * @param data 缓存数据
     * @param durationTime 持续时间
     */
    init(data: T, durationTime?: number) {
        this._data = data;
        if (durationTime) this._expirationTime = new Date(new Date().getTime() + durationTime);
    }
}

type CacheType = {
    SERVER_BASE_INFO: any;
    INVALID_USERS_TOKEN: any;
    IMPORT_CHAIN_DATA_STATUS: Map<string, boolean>;
    USER_INTERFACE_AUTH: { [index: string]: BFChainGodEyes.InterfaceAuth };
};
@Injectable({ singleton: true })
export class CacheHelper {
    // static NAMES = {
    //     SERVER_BASE_INFO: Symbol("serverBaseInfo"),
    //     INVALID_USERS_TOKEN: Symbol("invalidUsersToken"),
    //     IMPORT_CHAIN_DATA_STATUS: Symbol("importChainDataStatus"),
    //     USER_INTERFACE_AUTH: Symbol("userInterfaceAuth"),
    // };
    private _cachePool: Map<keyof CacheType, CachePoint<any>> = new Map();

    setCache<K extends keyof CacheType>(name: K, data: CacheType[K], durationTime?: number) {
        let cachePoint = this.getCache(name);
        cachePoint.init(data, durationTime);
        this._cachePool.set(name, cachePoint);
    }

    getCache<K extends keyof CacheType>(name: K) {
        let cachePoint = this._cachePool.get(name) as CachePoint<CacheType[K]>;
        if (!cachePoint) cachePoint = new CachePoint<CacheType[K]>();
        return cachePoint;
    }

    getData<K extends keyof CacheType>(name: K) {
        return this.getCache(name).data;
    }

    delCache<K extends keyof CacheType>(name: K) {
        this._cachePool.delete(name);
    }
}
