import { Injectable } from '@bfchain/util'
import { configHelper } from './config/configHelper'
import { logger } from '../logger'
import { LarkHelper } from './larkHelper'
import { wrapMessage } from './wrapResult'
import { format } from 'util'
import { KoaContext, BFChainGodEyes } from '../typings/types'

/**
 * 记录操作并发出相关消息
 */
@Injectable()
export class LogOpHelper {
    constructor(private __larkHelper: LarkHelper) {}
    preLog() {
        return `${new Date().toLocaleString()}`
    }
    /**
     * 发送消息至飞书
     */
    loginMessage(username: string) {
        let msg = `${this.preLog()} ${username} 登录了上帝之眼${configHelper.version}`
        logger.info(msg)
        this.__larkHelper.emit('sendMsg', msg)
    }
    /**
     * 根据操作类型，打印日志，并向飞书发送消息提醒
     */
    logOp(ctx: KoaContext, opType: string, respData?: BFChainGodEyes.ApiRetData, exContent?: any) {
        const userInfo = ctx.userInfo!
        let msg = `${this.preLog()} ${userInfo.name} 执行了 ${opType}`
        if (respData) {
            if (respData.failCount === 0 && respData.successCount === 0) return
            msg += ` ${wrapMessage(respData)}`
        }
        if (exContent) msg += format(exContent)
        logger.info(msg)
        this.__larkHelper.emit('sendMsg', msg)
    }
}
