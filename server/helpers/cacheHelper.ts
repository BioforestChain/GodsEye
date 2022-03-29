import { Injectable } from '@bfchain/util'
class CachePoint {
    private _data: any | undefined
    private _expirationTime: Date | undefined
    constructor() {}

    /**
     * 过期时间
     */
    get expirationTime() {
        return this._expirationTime
    }

    /**
     * 如果有过期时间,并且当前已过期,则删除数据
     */
    get data() {
        if (this.expirationTime && new Date() > this.expirationTime) this._data = undefined
        return this._data
    }

    /**
     * 初始化
     * @param data 缓存数据
     * @param durationTime 持续时间
     */
    init(data: any, durationTime?: number) {
        this._data = data
        if (durationTime) this._expirationTime = new Date(new Date().getTime() + durationTime)
    }
}

@Injectable({ singleton: true })
export class CacheHelper {
    static NAMES = {
        SERVER_BASE_INFO: Symbol('serverBaseInfo'),
        INVALID_USERS_TOKEN: Symbol('invalidUsersToken'),
        IMPORT_CHAIN_DATA_STATUS: Symbol('importChainDataStatus'),
        USER_INTERFACE_AUTH: Symbol('userInterfaceAuth'),
    }
    private _cachePool: Map<string | symbol, CachePoint> = new Map()

    setCache(name: string | symbol, data: any, durationTime?: number) {
        let cachePoint = this.getCache(name)
        cachePoint.init(data, durationTime)
        this._cachePool.set(name, cachePoint)
    }

    getCache(name: string | symbol) {
        let cachePoint = this._cachePool.get(name)
        if (!cachePoint) cachePoint = new CachePoint()
        return cachePoint
    }

    getData(name: string | symbol) {
        return this.getCache(name).data
    }

    delCache(name: string | symbol) {
        this._cachePool.delete(name)
    }
}
