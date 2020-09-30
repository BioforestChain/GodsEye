import 'colors'
import * as fs from 'fs'
import * as util from 'util'
import * as path from 'path'
import { LOG_ROOT_PATH } from './common'
import { configHelper } from './helpers/config/configHelper'

enum LOG_TAG {
    INFO = 'info',
    DEBUG = 'debug',
    ERROR = 'error',
}

class Logger {
    constructor() {
        const logPath = LOG_ROOT_PATH
        if (!fs.existsSync(logPath)) {
            fs.mkdirSync(logPath)
        }
    }
    private _printLog(str: any, tag: LOG_TAG, data?: any) {
        let prefix = `[${tag}]${new Date().toLocaleString(undefined, { hour12: false })}`
        let content = util.format(str)
        if (data) content += util.format(data)
        /**写入到文件的字符串 */
        const recordStr = `${prefix}: ${content}`
        //颜色
        switch (tag) {
            case LOG_TAG.ERROR: {
                prefix = prefix.bgRed
                break
            }
            case LOG_TAG.INFO: {
                break
            }
            case LOG_TAG.DEBUG: {
                prefix = prefix.gray
                break
            }
        }
        console.log(prefix + ': ' + content)
        const now = new Date()
        const month = now.getMonth() + 1 >= 10 ? '' + (now.getMonth() + 1) : '0' + (now.getMonth() + 1)
        const dateString = `${now.getFullYear()}-${month}-${now.getDate()}` /*  + new Date().toLocaleDateString().replace(/\//g, ""); */
        const logFile = path.join(LOG_ROOT_PATH, `${dateString}.log`)
        fs.writeFileSync(logFile, recordStr + '\n', {
            flag: 'as+',
        })
    }

    debug(str: any, data?: any) {
        const logLevel = configHelper.baseConfig.logLevel
        if (logLevel !== LOG_TAG.DEBUG) return
        this._printLog(str, LOG_TAG.DEBUG, data)
    }

    info(str: any, data?: any) {
        const logLevel = configHelper.baseConfig.logLevel
        if (logLevel !== LOG_TAG.DEBUG && logLevel !== LOG_TAG.INFO) return
        this._printLog(str, LOG_TAG.INFO, data)
    }

    error(str: any, data?: any) {
        this._printLog(str, LOG_TAG.ERROR, data)
    }
}

export const logger = new Logger()
