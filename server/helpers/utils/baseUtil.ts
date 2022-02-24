import * as fs from 'fs'
import path = require('path')
import { logger } from '../../logger'
import { errorCode } from '../moduleError/errorCode'
import { CustomError } from '../moduleError/customError'
import * as uuid from 'uuid'
import unzipper from 'unzipper'
import { REGEX_OBJECT, RESPONSE_CODE } from '../../common'

export class BaseUtil {
    constructor() {}

    sleep(ms: number) {
        return new Promise((cb) => setTimeout(cb, ms))
    }

    /**
     * 获取UUID
     * @returns {string}
     */
    getUuid(): string {
        return uuid.v4().replace(/-/g, '')
    }

    /**
     * 使用uuidv1生成随机字符串
     */
    uuidv1(): string {
        return uuid.v1()
    }

    /**
     * 判断版本号的格式是否正确
     * 返回版本号
     * @param {string} version 1.1.0 or v1.1.0 or V1.1.0
     * @returns
     */
    getVersion(version: string) {
        if (REGEX_OBJECT.VERSION.test(version) === false) {
            throw new Error(`version:${version} is invalid`)
        }
        const vcode = version.toString().replace(/^v/i, '')
        return vcode
    }

    /**
     * 判断版本号的格式是否正确
     * 计算版本值
     * @param {string} version 1.1.0 or v1.1.0 or V1.1.0
     * @returns
     */
    getVersionNumber(version: string) {
        const vcode = this.getVersion(version)
        /* 一共分三位：
         * 大版本号：*100000000
         * 中版本号：*10000
         * 小版本号：*1
         */
        const vcodeArr = vcode.split('.')
        let res = 0
        res += (parseInt(vcodeArr[0]) || 0) * 100000000
        res += (parseInt(vcodeArr[1]) || 0) * 10000
        res += parseInt(vcodeArr[2]) || 0
        return res
    }

    deleteDir(dirPath: string) {
        let files = []
        if (fs.existsSync(dirPath)) {
            files = fs.readdirSync(dirPath)
            files.forEach((file) => {
                let curPath = path.join(dirPath, file)
                if (fs.statSync(curPath).isDirectory()) {
                    this.deleteDir(curPath)
                } else {
                    fs.unlinkSync(curPath)
                }
            })
            fs.rmdirSync(dirPath)
        }
    }

    /**
     * 把二维数组展开成一维数组
     *
     * @param value 二维数组
     * @return 展开后的一维数组
     */
    flatten<T>(value: T[][]): T[] {
        let returnArr: T[] = []
        value.map((v) => {
            returnArr = returnArr.concat(v)
        })
        return returnArr
    }

    /**
     * 获取错误码对应的文字
     *
     * @param code 原始错误码字符串
     * @return 错误码对应的文字，如果没有文字则返回错误号
     */
    getErrorString(code: string): string {
        const codeArray = code.split('_')
        const codeNumber = codeArray[codeArray.length - 1]
        let codeMessage = errorCode[codeNumber]
        if (!codeMessage) {
            return `errorCode: ${codeNumber}`
        }
        return codeMessage
    }

    parseHost(host: string) {
        if (!REGEX_OBJECT.HOST.test(host)) throw new CustomError(RESPONSE_CODE.INVALID_HOST)
        const resultArr = host.split(':')
        return { hostname: resultArr[0], port: parseInt(resultArr[1]) }
    }

    /**
     * 统计命令返回
     *
     * @param returnArr 所有从节点返回的内容
     * @param type 命令类型
     * @return 成功数量，失败数量，返回给客户端的内容
     */
    calcResult(returnArr: BFChainGodEyes.ApiReturnType[], type: string, slicen = false): BFChainGodEyes.ApiRetData {
        let successCount = 0
        let failCount = 0
        let successInfo: any[] = []
        let failInfo: any[] = []
        returnArr.map((value) => {
            const info = value
            if (value.success === true) {
                //todo 加address
                successCount++
                successInfo.push(info)
                if (slicen) {
                    logger.info(`${type}成功 `, value.data)
                }
            } else {
                failCount++
                failInfo.push(info)
                if (slicen) {
                    logger.info(`${type}失败 `, value.data)
                }
            }
        })
        logger.debug(`---------------calcResult end returnArr.length:${returnArr.length} successCount:${successCount} failCount:${failCount}`)
        return {
            successCount,
            failCount,
            successInfo,
            failInfo,
        }
    }

    getHttpRangeStart(range: string | undefined) {
        if (!range) return 0
        const regResult = REGEX_OBJECT.HTTP_RANGE.exec(range)
        const startPos = regResult && regResult[1] ? regResult[1] : 0
        return Number(startPos)
    }
    slash(path: string) {
        const isExtendedLengthPath = /^\\\\\?\\/.test(path)
        const hasNonAscii = /[^\u0000-\u0080]+/.test(path) // eslint-disable-line no-control-regex

        if (isExtendedLengthPath || hasNonAscii) {
            return path
        }

        return path.replace(/\\/g, '/')
    }

    /**
     * 把o2合并到o1中
     * @param {*} o1
     * @param {*} o2
     */
    mergeO2ToO1(o1: any, o2: any) {
        for (let key in o2) {
            const value = o2[key]
            //如果o1没这个key 那么直接覆盖
            if (!o1.hasOwnProperty(key)) o1[key] = value
            else {
                if (Object.prototype.toString.call(value) === '[object Object]' && Object.prototype.toString.call(o1[key]) === '[object Object]') {
                    //如果o1,o2都有这个key ,并且都为object
                    this.mergeO2ToO1(o1[key], o2[key])
                } else {
                    o1[key] = value
                }
            }
        }
    }

    /**
     * 强制创建目录,如有同名文件,删除之
     * @param path
     */
    forceMkdir(path: string) {
        if (fs.existsSync(path)) {
            if (!fs.statSync(path).isDirectory()) {
                fs.unlinkSync(path)
                fs.mkdirSync(path, { recursive: true })
            }
        } else {
            fs.mkdirSync(path, { recursive: true })
        }
    }

    /**
     * 获取文件名后缀
     * @param filename
     * @param toLowcase
     */
    getFilenameSuffix(filename: string, toLowcase = true) {
        let result = null
        const regResult = REGEX_OBJECT.GET_FILENAME_SUFFIX.exec(filename)
        if (regResult && regResult.length) {
            result = regResult[1]
            if (toLowcase) result = result.toLowerCase()
        }
        return result
    }

    /**
     * 解压文件
     * @param {*} zipFile
     * @param {*} unzipPath
     */
    unzip(zipFile: string, unzipPath: string) {
        return new Promise(async (resolve, reject) => {
            if (!fs.existsSync(zipFile)) {
                return reject(new CustomError(RESPONSE_CODE.ZIP_FILE_NOT_EXIST))
            }

            fs.mkdirSync(unzipPath, { recursive: true })
            const unzipperExtractor = unzipper.Extract({ path: unzipPath })
            unzipperExtractor.on('error', (err) => {
                logger.error(`Get an error when unzip package, unzipPath: ${unzipPath} err:`, err)
                return reject(new CustomError(RESPONSE_CODE.UNZIP_ERROR))
            })

            const rs = fs.createReadStream(zipFile)

            logger.info(`${zipFile}解压开始`)
            rs.pipe(unzipperExtractor)

            rs.on('data', (chunk) => {
                // logger.debug(`${zipFile}解压中`);
            })
            rs.on('end', () => {
                logger.info(`${zipFile}解压结束`)
                resolve(null)
            })

            // unzipperExtractor.on('close', () => {
            //     logger.info(`${zipFile}安装完成`)
            // })
        })
    }

    /**
     * 计算包含汉字的字符串长度,一个汉字长度=2
     * @param str
     */
    calcStringContainingChineseLength(str: string) {
        if (typeof str !== 'string') throw `calcStringContainingChineseLength: not a string`
        let totalCount = 0
        for (let i = 0; i < str.length; i++) {
            const c = str.charCodeAt(i)
            if ((c >= 0x0001 && c <= 0x007e) || (0xff60 <= c && c <= 0xff9f)) {
                totalCount++
            } else {
                totalCount += 2
            }
        }
        return totalCount
    }

    /**
     * 判断v1与v2的大小。前面的版本比较高返回1，后面比较高返回-1 相同返回0
     * @param v1
     * @param v2
     */
     compareVersion(v1: string, v2: string) {
        if (v1[0] === "v" || v1[0] === "V") {
            v1 = v1.substr(1);
        }
        if (v2[0] === "v" || v2[0] === "V") {
            v2 = v2.substr(1);
        }
        if (v1 === v2) {
            return 0;
        }
        const vs1 = v1.split(".").map((a) => parseInt(a));
        const vs2 = v2.split(".").map((a) => parseInt(a));
        const length = Math.min(vs1.length, vs2.length);
        for (let i = 0; i < length; i++) {
            if (vs1[i] > vs2[i]) {
                return 1;
            } else if (vs1[i] < vs2[i]) {
                return -1;
            }
        }
        if (length === vs1.length) {
            return -1;
        } else {
            return 1;
        }
    }
}

export const baseUtil = new BaseUtil()
