import { Injectable } from '@bfchain/util'
import { API_OPTION, USER_STATUS, RESPONSE_CODE, HTTP_STATUS_CODE } from '../common'
import { CustomError } from '../helpers/moduleError/customError'

/**
 * 检查用户状态,未激活的账户只能访问部分接口
 */
@Injectable()
export class CheckUserStatus implements BFChainGodEyes.MiddlewareInterface {
    constructor() {}

    middleware = async (ctx: KoaContext, next: KoaNext) => {
        /**未激活的用户可以访问的接口标签 */
        const allowCallApiTags = [
            'LOGIN',
            'LOGOUT',
            'GET_VERIFICATION_CODE',
            'RESET_USER_PASSWORD',
            'GET_SERVER_BASE_INFO',
            'VERIFY_VERIFICATION_CODE',
            'CHANGE_USER_PASSWORD',
        ]
        if (ctx.userInfo) {
            if (!allowCallApiTags.includes(ctx.apiTag) && ctx.userInfo.status === USER_STATUS.UNACTICATED) {
                ctx.status = HTTP_STATUS_CODE.PERMISSION_DINIED
                throw new CustomError(RESPONSE_CODE.USER_STATUS_IS_UNACTICATED)
            }
        }
        await next()
    }
}
