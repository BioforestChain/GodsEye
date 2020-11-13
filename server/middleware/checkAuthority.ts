import { Injectable } from '@bfchain/util'
import { API_OPTION, RESPONSE_CODE, HTTP_STATUS_CODE } from '../common'
import { CustomError } from '../helpers/moduleError/customError'
import { logger } from '../logger'
import { KoaContext, KoaNext, BFChainGodEyes } from '../typings/types'

/**
 * 检查用户权限，在/api/admin/下的接口，只能是admin权限的用户才可以使用
 */
@Injectable()
export class CheckAuthority implements BFChainGodEyes.MiddlewareInterface {
    constructor() {}

    middleware = async (ctx: KoaContext, next: KoaNext) => {
        const apiOption = API_OPTION[ctx.apiTag]
        if (apiOption) {
            let role = 0
            if (ctx.userInfo) role = ctx.userInfo.role
            if ((role & apiOption.auth) !== apiOption.auth) {
                logger.debug(`CheckAuthority: ${role},${apiOption.auth}`)
                ctx.status = HTTP_STATUS_CODE.PERMISSION_DENIED
                throw new CustomError(RESPONSE_CODE.PERMISSION_DENIED)
            }
        }
        await next()
    }
}
