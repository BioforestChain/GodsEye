import * as fs from "fs";
import { cacheGetter, Injectable } from "@bfchain/util";

@Injectable()
export class ConfigHelper {
    baseConfigPath = process.cwd() + "/conf/baseConfig.json";
    constructor() {}

    @cacheGetter
    get baseConfig() {
        if (!fs.existsSync(this.baseConfigPath)) {
            throw new Error(`${this.baseConfigPath} is not exist`);
        }
        const baseConfig: BFChainGodEyes.BaseConfig = require(this.baseConfigPath);
        return baseConfig;
    }
}
