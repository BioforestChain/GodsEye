import * as fs from "fs";
import { Injectable } from "@bfchain/util";
import { ConfigHelper } from "./config/configHelper";

@Injectable()
export class BaseUtil {
    constructor(private configHelper: ConfigHelper) {}
    initIpAdnSecret() {
        const secretsPath = this.configHelper.secretsPath;
        const ipsPath = this.configHelper.ipsPath;
        if (!fs.existsSync(ipsPath)) {
            throw new Error(`Ips not exist ${ipsPath}`);
        }
        if (!fs.existsSync(secretsPath)) {
            throw new Error(`Delegates not exist ${secretsPath}`);
        }
        const baseConfig: BFChainGodEyes.BaseConfig = this.configHelper.baseConfig;
        if (baseConfig.allowMultiDelegate === false) {
            const ips: string[] = require(ipsPath);
            const delegatesSecret: string[] = require(secretsPath);

            if (ips.length !== delegatesSecret.length) {
                throw new Error("ip 的数量和受托人密钥的数量不相等");
            }

            // const ipAndSecrets: {
            //   [ip: string]: {
            //     ip: string;
            //     delegatesSecret: string[];
            //   };
            // } = {};

            const ipAndSecrets: BFChainGodEyes.DelegateIpConfig = {};

            for (let i = 0; i < ips.length; i++) {
                const ip = ips[i];
                ipAndSecrets[ip] = [delegatesSecret[i]];
            }
            const ip_secret_ConfigPath = this.configHelper.ip_secret_ConfigPath;
            if (!fs.existsSync(ip_secret_ConfigPath)) {
                throw new Error(`Mining machine config not exist, ${ip_secret_ConfigPath}`);
            }

            let delegateConf: BFChainGodEyes.DelegateIpConfig = require(this.configHelper
                .ip_secret_ConfigPath);

            delegateConf = ipAndSecrets;
            fs.writeFileSync(ip_secret_ConfigPath, JSON.stringify(delegateConf, null, 4));
        }
    }
}
