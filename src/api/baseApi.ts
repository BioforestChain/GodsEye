import * as fs from "fs";
import { baseUtil } from "../helpers/baseUtil";

export class BaseApi {
    _success: number = 0;
    _errorCount: number = 0;
    /**基础配置路径 */
    protected _baseConfigPath: string = process.cwd() + "/conf/baseConfig.json";
    /**受托人与ip配置路径 */
    protected _delegateConfigPath: string = process.cwd() + "/conf/ip-delegate.json";
    /**基础配置 */
    protected _baseConfig: SystemTools.BaseConfig;
    /**受托人与ip配置 */
    protected _delegateConf: SystemTools.DelegateIpConfig;
    constructor() {
        if (!fs.existsSync(this._baseConfigPath)) {
            throw new Error(`You don't have base config, ${this._baseConfigPath}`);
        }
        if (!fs.existsSync(this._delegateConfigPath)) {
            throw new Error(`You don't have delegate config, ${this._delegateConfigPath}`);
        }
        this._baseConfig = require(this._baseConfigPath);
        this._delegateConf = require(this._delegateConfigPath);
    }

    loadConfig() {
        baseUtil.initIpAdnSecret();
        if (!fs.existsSync(this._delegateConfigPath)) {
            throw new Error(`Mining machine config not exist, ${this._delegateConfigPath}`);
        }
        this._delegateConf = require(this._delegateConfigPath);
        // FIXME 接口的调用之前都会设置下面两个值为0，造成变量的耦合，非常容易出错。
        this._success = 0;
        this._errorCount = 0;
    }
}
