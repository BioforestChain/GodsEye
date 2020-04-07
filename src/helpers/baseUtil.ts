import * as fs from "fs";
const rootPath = process.cwd() + "/conf";
const configPath = "/conf/ip-delegate.json";
const fullAppConfigPath = process.cwd() + configPath;

class BaseUtil {
    initIpAdnSecret() {
        if (!fs.existsSync(rootPath)) {
            throw new Error(`Config not exist ${rootPath}`);
        }
        const ipsPath = `${rootPath}/ips.json`;
        if (!fs.existsSync(ipsPath)) {
            throw new Error(`Ips not exist ${ipsPath}`);
        }
        const delegatesSecretPath = `${rootPath}/delegatesSecret.json`;
        if (!fs.existsSync(delegatesSecretPath)) {
            throw new Error(`Delegates not exist ${delegatesSecretPath}`);
        }
        const baseConfig: BFChainGodEyes.BaseConfig = require(process.cwd() + "/conf/baseConfig.json");
        if (baseConfig.allowMultiDelegate === false) {
            const ips: string[] = require(ipsPath);
            const delegatesSecret: string[] = require(delegatesSecretPath);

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

            if (!fs.existsSync(fullAppConfigPath)) {
                throw new Error(`Mining machine config not exist, ${fullAppConfigPath}`);
            }

            let delegateConf: BFChainGodEyes.DelegateIpConfig = require(fullAppConfigPath);

            delegateConf = ipAndSecrets;
            fs.writeFileSync(fullAppConfigPath, JSON.stringify(delegateConf, null, 4));
        }
    }

    sleep(ms: number) {
        return new Promise(cb => setTimeout(cb, ms));
    }
}

export const baseUtil = new BaseUtil();
