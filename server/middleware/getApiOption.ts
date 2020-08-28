import { Injectable } from '@bfchain/util'
import { API_OPTION } from '../common'
import { logger } from '../logger'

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
            const urlOption = API_OPTION[key]
            if (urlOption.method === method && urlOption.path.toLowerCase() === originalUrl.toLowerCase()) {
                ctx.apiTag = key
                break
            }
        }
        logger.debug(`apiTag:${ctx.apiTag}`)
        await next()
    }
}
