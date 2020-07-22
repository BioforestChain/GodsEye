import { decode } from '../helpers/jwtToken'
import { Injectable } from '@bfchain/util'
import { CacheHelper } from '../helpers/cacheHelper'
import { CustomError } from '../helpers/moduleError/customError'
import { RESPONSE_CODE, HTTP_STATUS_CODE } from '../common'

/**
 * koa-jwt验证用户token，用cookie的形式
 */
@Injectable()
export class GetUserFromToken implements BFChainGodEyes.MiddlewareInterface {
    constructor(private __cacheHelper: CacheHelper) {}

    middleware = async (ctx: KoaContext, next: KoaNext) => {
        const token = ctx.cookies.get('jwt')
        const userInfo = decode(token as string)
        if (userInfo) {
            let invalidUserMap: Map<string,Date> | undefined = this.__cacheHelper.getData('invalidUserMap')
            if (invalidUserMap && invalidUserMap.has(userInfo.uid)) {
                //如果用户在失效名单中
                ctx.cookies.set('jwt')
                ctx.status = HTTP_STATUS_CODE.AUTH_ERROR
                throw new CustomError(RESPONSE_CODE.NOT_LOG_IN)
            }
            ctx.userInfo = userInfo
        }
        await next()
    }
}
