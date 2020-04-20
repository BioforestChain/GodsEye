import * as fs from "fs";
import { cacheGetter, Injectable } from "@bfchain/util";

@Injectable()
export class ConfigHelper {
    netTypePath = `${process.cwd()}/conf/netType.json`;
    /**基础配置路径 */
    baseConfigPath = `${process.cwd()}/conf/${this.netType}-baseConfig.json`;
    /**受托人与ip配置路径 */
    ip_secret_ConfigPath = `${process.cwd()}/conf/${this.netType}-ip-secret.json`;
    /**受托人私钥配置路径 */
    secretsPath = `${process.cwd()}/conf/${this.netType}-secrets.json`;
    /**ip配置路径 */
    ipsPath = `${process.cwd()}/conf/${this.netType}-ips.json`;
    /**api配置路径 */
    apiPath = `${process.cwd()}/conf/api.json`;
    constructor() {}

    @cacheGetter
    get baseConfig() {
        if (!fs.existsSync(this.baseConfigPath)) {
            throw new Error(`${this.baseConfigPath} is not exist`);
        }
        const baseConfig: BFChainGodEyes.BaseConfig = require(this.baseConfigPath);
        if (this.netType === "testnet") {
            baseConfig.ports.blockChainPort = 19003;
        } else if (this.netType === "mainnet") {
            baseConfig.ports.blockChainPort = 9003;
        } else {
            throw new Error(`netType should be testnet or mainnet`);
        }
        return baseConfig;
    }

    @cacheGetter
    get netType() {
        if (!fs.existsSync(this.netTypePath)) {
            throw new Error(`${this.netTypePath} is not exist`);
        }
        const netTypeConfig: BFChainGodEyes.NetTypeConfig = require(this.netTypePath);
        return netTypeConfig.netType;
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
        return `god_eyes`; //todo 放到配置里
    }
}
