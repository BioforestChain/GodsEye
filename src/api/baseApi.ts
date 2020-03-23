import * as fs from "fs";
import { baseUtil } from "../helpers/baseUtil";

export class BaseApi {
    _delegateConf: SystemTools.SystemConfig;
    _configPath: string;
    _success: number = 0;
    _errorCount: number = 0;
    protected _baseConfig: SystemTools.BaseConfig = require(process.cwd() + "/conf/baseConfig.json");
    constructor(configPath: string) {
        this._configPath = configPath;
        this._delegateConf = require(configPath);
    }

  loadConfig() {
    baseUtil.initIpAdnSecret();
    if (!fs.existsSync(this._configPath)) {
      throw new Error(`Mining machine config not exist, ${this._configPath}`);
    }
    this._delegateConf = require(this._configPath);
    this._success = 0;
    this._errorCount = 0;
  }
}
