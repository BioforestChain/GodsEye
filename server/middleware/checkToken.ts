import koaJwt from 'koa-jwt'
import { secret } from '../helpers/jwtToken'
import { Injectable } from '@bfchain/util'
import { CustomError } from '../helpers/moduleError/customError'
import { RESPONSE_CODE, HTTP_STATUS_CODE } from '../common'
import { logger } from '../logger'

/**
 * koa-jwt验证用户token，用cookie的形式
 */
@Injectable()
export class CheckToken implements BFChainGodEyes.MiddlewareInterface {
    constructor() {}

    middleware = async (ctx: KoaContext, next: KoaNext) => {
        /**未登录可以访问的apiTag */
        const allowCallApiTags = ['LOGIN', 'LOGOUT', 'GET_VERIFICATION_CODE', 'RESET_USER_PASSWORD', 'GET_SERVER_BASE_INFO', 'VERIFY_VERIFICATION_CODE']
        if (allowCallApiTags.includes(ctx.apiTag)) return await next()
        try {
            // const token = (ctx.request.query && ctx.request.query.token) || (ctx.request.body && ctx.request.body.token)
            const token = ctx.request.headers.token
            if (token) ctx.headers.cookie = `jwt=${token}; path=/; httponly`
            await koaJwt({ secret: secret, cookie: 'jwt' })(ctx, next)
            /* .unless({
            path: [/^\/login/, /^\/logout/, /^\/verificationCode/, /^\/user\/resetPassword/, /^\/serverInfo/, /^\/verify\/verificationCode/],
        }) */
        } catch (e) {
            // logger.debug(`CheckToken:${e}`)
            if (e.status === HTTP_STATUS_CODE.AUTH_ERROR) {
                ctx.status = HTTP_STATUS_CODE.AUTH_ERROR
                throw new CustomError(RESPONSE_CODE.NOT_LOG_IN)
            } else {
                throw e
            }
        }
    }
}
