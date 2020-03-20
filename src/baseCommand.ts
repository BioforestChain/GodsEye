import * as fs from "fs";

export class BaseCommand {
    _delegateConf: SystemTools.SystemConfig;
    _configPath: string;
    _success: number = 0;
    _errorCount: number = 0;
    constructor(configPath: string) {
        this._configPath = configPath;
        this._delegateConf = require(configPath);
    }

    loadConfig() {
        if (!fs.existsSync(this._configPath)) {
            throw new Error(`Mining machine config not exist, ${this._configPath}`);
        }
        this._delegateConf = require(this._configPath);
        this._success = 0;
        this._errorCount = 0;
    }
}
