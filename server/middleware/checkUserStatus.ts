import { Injectable } from '@bfchain/util'
import { USER_STATUS, RESPONSE_CODE, HTTP_STATUS_CODE, UNACTICATED_CAN_CALL_APIS } from '../common'
import { CustomError } from '../helpers/moduleError/customError'
import { KoaContext, KoaNext, BFChainGodEyes } from '../typings/types'

/**
 * 检查用户状态,未激活的账户只能访问部分接口
 */
@Injectable()
export class CheckUserStatus implements BFChainGodEyes.MiddlewareInterface {
    constructor() {}

    middleware = async (ctx: KoaContext, next: KoaNext) => {
        if (ctx.userInfo) {
            if (!UNACTICATED_CAN_CALL_APIS.includes(ctx.apiTag) && ctx.userInfo.status === USER_STATUS.UNACTICATED) {
                ctx.status = HTTP_STATUS_CODE.PERMISSION_DENIED
                throw new CustomError(RESPONSE_CODE.USER_STATUS_IS_UNACTICATED)
            }
        }
        await next()
    }
}
