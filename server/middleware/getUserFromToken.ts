import { decode } from '../helpers/jwtToken'
import { Injectable } from '@bfchain/util'

/**
 * koa-jwt验证用户token，用cookie的形式
 */
@Injectable()
export class GetUserFromToken implements BFChainGodEyes.MiddlewareInterface {
    constructor() {}

    middleware = async (ctx: KoaContext, next: KoaNext) => {
        const token = ctx.cookies.get('jwt')
        const userInfo = decode(token as string)
        if (userInfo) ctx.userInfo = userInfo
        await next()
    }
}
