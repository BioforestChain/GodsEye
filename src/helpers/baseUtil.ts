import * as fs from "fs";
import path = require("path");

export class BaseUtil {
    constructor() {}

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

export const baseUtil = new BaseUtil();
