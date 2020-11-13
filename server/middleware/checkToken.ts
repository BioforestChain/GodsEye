import koaJwt from 'koa-jwt'
import { secret } from '../helpers/jwtToken'
import { Injectable } from '@bfchain/util'
import { CustomError } from '../helpers/moduleError/customError'
import { RESPONSE_CODE, HTTP_STATUS_CODE, NO_LOGIN_CAN_CALL_APIS } from '../common'
import { KoaContext, KoaNext, BFChainGodEyes } from '../typings/types'

/**
 * koa-jwt验证用户token，用cookie的形式
 */
@Injectable()
export class CheckToken implements BFChainGodEyes.MiddlewareInterface {
    constructor() {}

    middleware = async (ctx: KoaContext, next: KoaNext) => {
        if (NO_LOGIN_CAN_CALL_APIS.includes(ctx.apiTag)) return await next()
        try {
            // const token = (ctx.request.query && ctx.request.query.token) || (ctx.request.body && ctx.request.body.token)
            const token = ctx.request.headers.token
            if (token) ctx.headers.cookie = `jwt=${token}; path=/; httponly`
            await koaJwt({ secret: secret, cookie: 'jwt' })(ctx as any, next)
        } catch (e) {
            if (e.status === HTTP_STATUS_CODE.AUTH_ERROR) {
                ctx.status = HTTP_STATUS_CODE.AUTH_ERROR
                throw new CustomError(RESPONSE_CODE.NOT_LOG_IN)
            } else {
                throw e
            }
        }
    }
}
