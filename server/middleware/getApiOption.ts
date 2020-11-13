import { Injectable } from '@bfchain/util'
import { API_OPTION, HTTP_STATUS_CODE } from '../common'
import { logger } from '../logger'
import { KoaContext, KoaNext, BFChainGodEyes } from '../typings/types'

/**
 * 获取当前访问的接口tag,并保存在ctx中
 */
@Injectable()
export class GetApiTag implements BFChainGodEyes.MiddlewareInterface {
    constructor() {}

    middleware = async (ctx: KoaContext, next: KoaNext) => {
        const originalUrl = ctx.path
        const method = ctx.method
        for (let key in API_OPTION) {
            const urlOption = API_OPTION[key as BFChainGodEyes.API_TAGS]
            if (urlOption.method.toLowerCase() === method.toLowerCase() && urlOption.path.toLowerCase() === originalUrl.toLowerCase()) {
                ctx.apiTag = key as BFChainGodEyes.API_TAGS
                break
            }
        }
        if (!ctx.apiTag) {
            ctx.status = HTTP_STATUS_CODE.NOT_FOUND
            throw new Error('Not Found')
        }
        logger.debug(`apiTag:${ctx.apiTag}`)
        await next()
    }
}
