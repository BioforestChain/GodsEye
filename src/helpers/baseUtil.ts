import * as fs from "fs";
import { Injectable } from "@bfchain/util";
import { ConfigHelper } from "./config/configHelper";
import path = require("path");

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
                throw new Error("ip 的数量和身份密钥的数量不相等");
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

    sleep(ms: number) {
        return new Promise(cb => setTimeout(cb, ms));
    }

    /**
     * 判断版本号的格式是否正确
     * 计算版本值
     * @param {string} version 1.1.0 or v1.1.0 or V1.1.0
     * @param {boolen} format true：返回版本号 false：返回版本值
     * @returns
     */
    versionToNumber(version: string, format: boolean = false) {
        if (!/^v?\d+(\.\d+){2}/i.test(version)) {
            return false;
        }

        const vcode = version.toString().replace(/^v/i, "");
        if (format) return vcode;

        /* 一共分三位：
         * 大版本号：*1000000
         * 中版本号：*1000
         * 小版本号：*1
         */
        const vcodeArr = vcode.split(".");
        let res = 0;
        res += (parseInt(vcodeArr[0]) || 0) * 1000000;
        res += (parseInt(vcodeArr[1]) || 0) * 1000;
        res += parseInt(vcodeArr[2]) || 0;
        return res;
    }

    mkdirSync(dir: string) {
        return new Promise((resolve, reject) => {
            let paths = dir.replace(/\\/g, "/").split("/");
            let index = 1;
            const next = (index: number) => {
                if (index > paths.length) {
                    return resolve();
                }

                let newPath = paths.slice(0, index).join("/");
                fs.access(newPath, err => {
                    //文件不存在就创建
                    if (err) {
                        fs.mkdir(newPath, err => {
                            next(index + 1);
                        });
                    } else {
                        next(index + 1);
                    }
                });
            };
            next(index);
        });
    }

    deleteDir(dirPath: string) {
        let files = [];
        if (fs.existsSync(dirPath)) {
            files = fs.readdirSync(dirPath);
            files.forEach(file => {
                let curPath = path.join(dirPath, file);
                if (fs.statSync(curPath).isDirectory()) {
                    this.deleteDir(curPath);
                } else {
                    fs.unlinkSync(curPath);
                }
            });
            fs.rmdirSync(dirPath);
        }
    }
}
