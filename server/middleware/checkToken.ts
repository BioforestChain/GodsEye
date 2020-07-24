import koaJwt from 'koa-jwt'
import { secret } from '../helpers/jwtToken'
import { Injectable } from '@bfchain/util'
import { CustomError } from '../helpers/moduleError/customError'
import { RESPONSE_CODE, HTTP_STATUS_CODE } from '../common'

/**
 * koa-jwt验证用户token，用cookie的形式
 */
@Injectable()
export class CheckToken implements BFChainGodEyes.MiddlewareInterface {
    constructor() {}

    middleware = async (ctx: KoaContext, next: KoaNext) => {
        try {
            const token = ctx.request.query.token || ctx.request.body.token
            if (token) ctx.headers.cookie = `jwt=${token}; path=/; httponly`
            await koaJwt({ secret: secret, cookie: 'jwt' }).unless({
                // path: [/^(?!\/api\/)/, /^\/api\/help/, /^\/api\/login/, /^\/api\/getNetType/, /^\/api\/version/, /^\/api\/package/],
                path: [/^\/login/, /^\/logout/, /^\/verificationCode/, /^\/user\/resetPassword/, /^\/serverInfo/, /^\/verify\/verificationCode/],
                // path: [],
            })(ctx, next)
        } catch (e) {
            if (e.status === 401) {
                ctx.status = HTTP_STATUS_CODE.AUTH_ERROR
                throw new CustomError(RESPONSE_CODE.NOT_LOG_IN)
            } else {
                throw e
            }
        }
    }
}
