import { HTTP_STATUS_CODE, RESPONSE_CODE } from '../common'
import { wrapResult } from '../helpers/wrapResult'
import { CustomError } from '../helpers/moduleError/customError'
import { Injectable } from '@bfchain/util'
import * as util from 'util'
import { logger } from '../logger'

/**
 * 统一处理返回，改为{code,message,data}形式
 */
@Injectable()
export class GenResult implements BFChainGodEyes.MiddlewareInterface {
    constructor() {}

    middleware = async (ctx: KoaContext, next: KoaNext) => {
        try {
            await next()
            // if (ctx.status !== HTTP_STATUS_CODE.OK && !ctx.body) {
            //     ctx.body = wrapResult(RESPONSE_CODE.ERROR, ctx.message)
            // }
        } catch (e) {
            logger.error(e)
            let code = RESPONSE_CODE.ERROR
            if (e instanceof CustomError) code = e.code
            if (ctx.status === HTTP_STATUS_CODE.OK) ctx.status = HTTP_STATUS_CODE.SERVER_ERR
            // logger.error(e.message || e);
            // if (e.status) {
            //     //http错误
            //     ctx.status = e.status
            //     ctx.body = wrapResult(code, e.message || e)
            // } else {
            //     ctx.status = HTTP_STATUS_CODE.SERVER_ERR
            ctx.body = wrapResult(code, util.format(e.message || e))
            // }
        }
    }
}
