import * as fs from "fs";
import { BNID_TYPE } from "@bfchain/core";
import { cacheGetter } from "@bfchain/util";

class ConfigHelper {
    netTypePath = `${process.cwd()}/conf/netType.json`;
    /**基础配置路径 */
    baseConfigPath = `${process.cwd()}/conf/${this.netType}-baseConfig.json`;
    /**身份与ip配置路径 */
    ip_secret_ConfigPath = `${process.cwd()}/conf/${this.netType}-ip-secret.json`;
    /**身份私钥配置路径 */
    secretsPath = `${process.cwd()}/conf/${this.netType}-secrets.json`;
    /**ip配置路径 */
    ipsPath = `${process.cwd()}/conf/${this.netType}-ips.json`;
    /**api配置路径 */
    apiPath = `${process.cwd()}/conf/api.json`;
    /**节点广播配置路径 */
    broadcastPath = `${process.cwd()}/conf/${this.netType}-broadcast.json`;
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
    @cacheGetter
    get BNIDTYPE() {
        const netType = this.netType;
        if (netType === "mainnet") {
            return BNID_TYPE.MAINNET;
        } else if (netType === "testnet") {
            return BNID_TYPE.TESTNET;
        } else {
            throw new Error(`netType: ${netType} wrong`);
        }
    }

    @cacheGetter
    get mongoDbRootPath() {
        const appConfig = this.baseConfig;
        const mongo = appConfig.mongoDb;
        return `mongodb://${mongo.user.user}:${mongo.user.pwd}@127.0.0.1:${appConfig.ports.mongo}`;
    }

    @cacheGetter
    get mongoDbPath() {
        return `${this.mongoDbRootPath}/${this.mongoDatabaseName}`;
    }

    @cacheGetter
    get mongoDatabaseName() {
        return `god_eyes`; //todo 放到配置里
    }

    initIpAndSecret() {
        const secretsPath = this.secretsPath;
        const ipsPath = this.ipsPath;
        if (!fs.existsSync(ipsPath)) {
            throw new Error(`Ips not exist ${ipsPath}`);
        }
        if (!fs.existsSync(secretsPath)) {
            throw new Error(`Delegates not exist ${secretsPath}`);
        }
        const baseConfig: BFChainGodEyes.BaseConfig = this.baseConfig;
        if (baseConfig.allowMultiDelegate === false) {
            const ips: string[] = JSON.parse(fs.readFileSync(ipsPath).toString());
            const delegatesSecret: string[] = JSON.parse(fs.readFileSync(secretsPath).toString());

            if (ips.length !== delegatesSecret.length) {
                throw new Error("ip 的数量和身份密钥的数量不相等");
            }

            const ipAndSecrets: BFChainGodEyes.DelegateIpConfig = {};
            for (let i = 0; i < ips.length; i++) {
                const ip = ips[i];
                ipAndSecrets[ip] = [delegatesSecret[i]];
            }
            const ip_secret_ConfigPath = this.ip_secret_ConfigPath;
            if (!fs.existsSync(ip_secret_ConfigPath)) {
                throw new Error(`Mining machine config not exist, ${ip_secret_ConfigPath}`);
            }

            let delegateConf: BFChainGodEyes.DelegateIpConfig = require(ip_secret_ConfigPath);

            delegateConf = ipAndSecrets;
            fs.writeFileSync(ip_secret_ConfigPath, JSON.stringify(delegateConf, null, 4));
        }
    }

    get delegateConf() {
        this.initIpAndSecret();
        if (!fs.existsSync(this.ip_secret_ConfigPath)) {
            throw new Error(`You don't have delegate config, ${this.ip_secret_ConfigPath}`);
        }
        const str = fs.readFileSync(this.ip_secret_ConfigPath).toString();
        const delegateConf: BFChainGodEyes.DelegateIpConfig = JSON.parse(str);
        return delegateConf;
    }

    get broadcastConfig() {
        if (!fs.existsSync(this.broadcastPath)) {
            throw new Error(`You don't have broadcast config, ${this.broadcastPath}`);
        }
        const broadcastConfig: BFChainGodEyes.BroadcastInfo = require(this.broadcastPath);
        return broadcastConfig;
    }

    rewriteBroadcastList(results: string) {
        fs.writeFileSync(this.broadcastPath, results);
    }
}

export const configHelper = new ConfigHelper();
