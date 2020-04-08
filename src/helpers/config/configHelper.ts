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
    @cacheGetter
    get netType() {
        let netType = "unknow";
        if (this.baseConfig.ports.blockChainPort === 19003) {
            netType = "testnet";
        } else if (this.baseConfig.ports.blockChainPort === 9003) {
            netType = "mainnet";
        }
        return netType;
    }
    getMongoDbRootPath() {
        const appConfig = this.baseConfig;
        const mongo = appConfig.mongoDb;
        return `mongodb://${mongo.user.user}:${mongo.user.pwd}@127.0.0.1:${appConfig.ports.mongo}`;
    }

    getMongoDbPath() {
        return `${this.getMongoDbRootPath()}/${this.getMongoDatabaseName()}`;
    }

    /**
     * Get mongo db config items
     * @returns object JSON of mongodb config
     */
    getMongoDatabaseName() {
        return `god_eyes`;//todo 放到配置里
    }
}
