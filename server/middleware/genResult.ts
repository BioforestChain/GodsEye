import { HTTP_STATUS_CODE, RESPONSE_CODE } from '../common'
import { wrapResult } from '../helpers/wrapResult'
import { CustomError } from '../helpers/moduleError/customError'
import { Injectable } from '@bfchain/util'
import * as util from 'util'
import { logger } from '../logger'
import { KoaContext,KoaNext, BFChainGodEyes } from '../typings/types'

/**
 * 统一处理返回，改为{code,message,data}形式
 */
@Injectable()
export class GenResult implements BFChainGodEyes.MiddlewareInterface {
    constructor() {}

    middleware = async (ctx: KoaContext, next: KoaNext) => {
        try {
            await next()
        } catch (e) {
            let code = RESPONSE_CODE.ERROR
            if (e instanceof CustomError) {
                code = e.code
                logger.error(`CustomError code:${code}`)
            } else {
                logger.error(`other error:`, e)
            }
            if (ctx.status === HTTP_STATUS_CODE.OK) ctx.status = HTTP_STATUS_CODE.SERVER_ERR
            let message = e || ''
            if (e.hasOwnProperty('message')) message = e.message || ''
            ctx.body = wrapResult(code, util.format(message))
        }
    }
}
