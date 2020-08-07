import * as fs from 'fs'
import path = require('path')
import { logger } from '../../logger'
import { errorCode } from '../moduleError/errorCode'
import { CustomError } from '../moduleError/customError'
import uuid from 'uuid'
import { REGEX_OBJECT, RESPONSE_CODE } from '../../common'

export class BaseUtil {
    constructor() {}

    sleep(ms: number) {
        return new Promise(cb => setTimeout(cb, ms))
    }

    /**
     * 获取UUID
     * @returns {string}
     */
    getUuid(): string {
        return uuid.v4().replace(/-/g, '')
    }

    /**
     * 判断版本号的格式是否正确
     * 返回版本号
     * @param {string} version 1.1.0 or v1.1.0 or V1.1.0
     * @returns
     */
    getVersion(version: string) {
        if (/^v?\d(\d?){2}(\.\d(\d?){2}){2}$/i.test(version) === false) {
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
         * 大版本号：*1000000
         * 中版本号：*1000
         * 小版本号：*1
         */
        const vcodeArr = vcode.split('.')
        let res = 0
        res += (parseInt(vcodeArr[0]) || 0) * 1000000
        res += (parseInt(vcodeArr[1]) || 0) * 1000
        res += parseInt(vcodeArr[2]) || 0
        return res
    }

    mkdirSync(dir: string) {
        return new Promise((resolve, reject) => {
            let paths = dir.replace(/\\/g, '/').split('/')
            let index = 1
            const next = (index: number) => {
                if (index > paths.length) {
                    return resolve()
                }

                let newPath = paths.slice(0, index).join('/')
                fs.access(newPath, err => {
                    //文件不存在就创建
                    if (err) {
                        fs.mkdir(newPath, err => {
                            next(index + 1)
                        })
                    } else {
                        next(index + 1)
                    }
                })
            }
            next(index)
        })
    }

    deleteDir(dirPath: string) {
        let files = []
        if (fs.existsSync(dirPath)) {
            files = fs.readdirSync(dirPath)
            files.forEach(file => {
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
        value.map(v => {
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
    calcResult(returnArr: BFChainGodEyes.ApiReturnType[], type: string, slicen = true): BFChainGodEyes.ApiRetData {
        let succNum = 0
        let failNum = 0
        let succInfo: any[] = []
        let failInfo: BFChainGodEyes.FailInfoType[] = []
        returnArr.map(value => {
            if (value.success === true) {
                succNum++
                succInfo.push(Object.assign({ hostname: value.hostname }, value.result))
                if (slicen) {
                    logger.printLog(`${type}成功 `, value.result)
                }
            } else {
                failNum++
                let error: BFChainGodEyes.FailInfoType
                if (value.error instanceof Error) {
                    error = { hostname: value.hostname, message: value.error.message }
                } else {
                    error = {
                        hostname: value.hostname,
                        uuid: value.error.uuid,
                        code: value.error.code,
                        message: this.getErrorString(value.error.code),
                    }
                }
                failInfo.push(error)
                if (slicen) {
                    logger.printLog(`${type}失败 `, error)
                }
            }
        })
        return {
            // success: succNum,
            // errorCount: failNum,
            // respData: {
            successCount: succNum,
            failCount: failNum,
            // code: RESPONSE_CODE.NORMAL,
            // msg: `${type}成功${succNum}个，失败${failNum}个`,
            succInfo: succInfo,
            failInfo: failInfo,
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
}

export const baseUtil = new BaseUtil()
