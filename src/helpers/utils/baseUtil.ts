import * as fs from "fs";
import path = require("path");
import { logger } from "../../logger";
import { errorCode } from "../moduleError/errorCode";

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

    /**
     * 把二维数组展开成一维数组
     *
     * @param value 二维数组
     * @return 展开后的一维数组
     */
    flatten<T>(value: T[][]): T[] {
        let returnArr: T[] = [];
        value.map(v => {
            returnArr = returnArr.concat(v);
        });
        return returnArr;
    }

    /**
     * 获取错误码对应的文字
     *
     * @param code 原始错误码字符串
     * @return 错误码对应的文字，如果没有文字则返回错误号
     */
    getErrorString(code: string): string {
        const codeArray = code.split("_");
        const codeNumber = codeArray[codeArray.length - 1];
        let codeMessage = errorCode[codeNumber];
        if (!codeMessage) {
            return `errorCode: ${codeNumber}`;
        }
        return codeMessage;
    }

    /**
     * 统计命令返回
     *
     * @param returnArr 所有从节点返回的内容
     * @param type 命令类型
     * @return 成功数量，失败数量，返回给客户端的内容
     */
    calcResult(
        returnArr: BFChainGodEyes.ApiReturnType[],
        type: string,
        slicen = true,
    ): {
        success: number;
        errorCount: number;
        respData: BFChainGodEyes.ApiRetData;
    } {
        let succNum = 0;
        let failNum = 0;
        let succInfo: any[] = [];
        let failInfo: BFChainGodEyes.FailInfoType[] = [];
        returnArr.map(value => {
            if (value.success === true) {
                succNum++;
                succInfo.push(Object.assign({ ip: value.ip }, value.result));
                if (slicen) {
                    logger.printLog(`${type}成功 `, value.result);
                }
            } else {
                failNum++;
                let error: BFChainGodEyes.FailInfoType;
                if (value.error instanceof Error) {
                    error = { ip: value.ip, message: value.error.message };
                } else {
                    error = {
                        ip: value.ip,
                        uuid: value.error.uuid,
                        code: value.error.code,
                        message: this.getErrorString(value.error.code),
                    };
                }
                failInfo.push(error);
                if (slicen) {
                    logger.printLog(`${type}失败 `, error);
                }
            }
        });
        return {
            success: succNum,
            errorCount: failNum,
            respData: {
                status: 1,
                msg: `${type}成功${succNum}个，失败${failNum}个`,
                succInfo: succInfo,
                failInfo: failInfo,
            },
        };
    }
}

export const baseUtil = new BaseUtil();
