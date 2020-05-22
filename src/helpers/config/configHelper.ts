import * as fs from "fs";
import { cacheGetter } from "@bfchain/util";
import { baseUtil } from "../baseUtil";

export class ConfigHelper {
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
        if (!this.baseConfig.broadcast.manual) {
            this.generateBroadcastList();
        }
        const broadcastConfig: BFChainGodEyes.BroadcastInfo = require(this.broadcastPath);
        return broadcastConfig;
    }

    /**
     * 生成所有节点的广播列表
     *
     * @return
     */
    generateBroadcastList() {
        const delegateConf = this.delegateConf;
        const ips = Object.keys(delegateConf);
        const broadcastCfg = this.baseConfig.broadcast;
        const protectNum = broadcastCfg.protectNum;
        const groupNum = broadcastCfg.groupNum;
        if (ips.length < protectNum + groupNum) {
            throw new Error(
                `节点数量(${ips.length})少于保护节点数+广播分组数(${protectNum +
                    groupNum})，请修改配置`,
            );
        }
        //受保护的节点
        const protectNodes: string[] = ips.splice(0, protectNum);
        //广播组
        const groupParentNodes: string[] = ips.splice(0, groupNum);
        const childGroups: string[][] = [];
        const groupLength = Math.ceil(ips.length / groupNum);
        for (let i = 0; i < groupNum; i++) {
            childGroups.push(ips.splice(0, groupLength));
        }
        let results: BFChainGodEyes.BroadcastInfo = {};
        //受保护的节点，广播列表为（所有组播父节点）
        for (let idx = 0; idx < protectNodes.length; idx++) {
            results[protectNodes[idx]] = groupParentNodes;
        }
        //组播父节点，广播列表为（所有受保护的节点 + 其他组播父节点 + 自己组的子节点）
        for (let idx = 0; idx < groupParentNodes.length; idx++) {
            results[groupParentNodes[idx]] = protectNodes
                .concat(
                    groupParentNodes.filter(node => {
                        if (groupParentNodes[idx] !== node) {
                            return node;
                        }
                    }),
                )
                .concat(childGroups[idx]);
        }
        //组播子节点，广播列表为（所有组播父节点）
        childGroups.forEach(groupChildNodes => {
            groupChildNodes.forEach(childIp => {
                results[childIp] = groupParentNodes;
            });
        });
        //替换list里的ip为secret
        for (const ip in results) {
            let list = results[ip];
            const newList: string[] = [];
            list.forEach(ip => {
                newList.push(delegateConf[ip][0]);
            });
            results[ip] = newList;
        }
        fs.writeFileSync(this.broadcastPath, JSON.stringify(results, null, 4));
    }
}

export const configHelper = new ConfigHelper();
