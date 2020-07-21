export class CacheHelper {
    private _data: any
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
