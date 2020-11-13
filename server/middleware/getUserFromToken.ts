import { decode, InvalidTokenHelper } from '../helpers/jwtToken'
import { Injectable } from '@bfchain/util'
import { CustomError } from '../helpers/moduleError/customError'
import { RESPONSE_CODE, HTTP_STATUS_CODE } from '../common'
import { logger } from '../logger'
import { UserDB } from '../db/userDB'
import { KoaContext, KoaNext, BFChainGodEyes } from '../typings/types'

/**
 * koa-jwt验证用户token，用cookie的形式
 */
@Injectable()
export class GetUserFromToken implements BFChainGodEyes.MiddlewareInterface {
    constructor(private __invalidTokenHelper: InvalidTokenHelper, private __userDB: UserDB) {}

    middleware = async (ctx: KoaContext, next: KoaNext) => {
        const token = ctx.cookies.get('jwt')
        const userInfo = decode(token as string)
        if (userInfo) {
            const invalidTokensUids = await this.__invalidTokenHelper.get()
            if (invalidTokensUids[userInfo.uid]) {
                // let invalidUserMap: Map<string,Date> | undefined = this.__cacheHelper.getData('invalidUserMap')
                // if (invalidUserMap && invalidUserMap.has(userInfo.uid)) {
                //如果用户在失效名单中
                logger.debug(`GetUserFromToken: ${userInfo.uid},${invalidTokensUids}`)
                ctx.cookies.set('jwt')
                ctx.status = HTTP_STATUS_CODE.AUTH_ERROR
                throw new CustomError(RESPONSE_CODE.NOT_LOG_IN)
            }
            const dbUser = await this.__userDB.model.findOne({ uid: userInfo.uid }).lean()
            if (!dbUser) throw new CustomError(RESPONSE_CODE.USER_NOT_EXIST)
            ctx.userInfo = dbUser
        }
        await next()
    }
}
