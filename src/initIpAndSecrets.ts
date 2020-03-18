import * as fs from "fs";

const rootPath = process.cwd() + "/conf";

const configPath = "/conf/ip-delegateSecret-conf.json";
const fullAppConfigPath = process.cwd() + configPath;

class InitIpAndSecret {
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

    const ips: string[] = require(ipsPath).ips;
    const delegatesSecret: string[] = require(delegatesSecretPath)
      .delegatesSecret;

    if (ips.length !== delegatesSecret.length) {
      throw new Error("ip 的数量和受托人密钥的数量不相等");
    }

    // const ipAndSecrets: {
    //   [ip: string]: {
    //     ip: string;
    //     delegatesSecret: string[];
    //   };
    // } = {};

    const ipAndSecrets: {
      ip: string;
      delegatesSecret: string[];
    }[] = [];

    for (let i = 0; i < ips.length; i++) {
      const ip = ips[i];
      ipAndSecrets[ipAndSecrets.length] = {
        ip,
        delegatesSecret: [delegatesSecret[i]]
      };
    }

    if (!fs.existsSync(fullAppConfigPath)) {
      throw new Error(`Mining machine config not exist, ${fullAppConfigPath}`);
    }

    const delegateConf: SystemTools.SystemConfig = require(fullAppConfigPath);

    delegateConf.systemDelegates = ipAndSecrets;
    if (!delegateConf.timeout) {
      delegateConf.timeout = 20000;
    }
    fs.writeFileSync(fullAppConfigPath, JSON.stringify(delegateConf, null, 4));
  }
}

export const initIpAndSecret = new InitIpAndSecret();
