import { decode } from '../helpers/jwtToken'
import { Injectable } from '@bfchain/util'
import { API_OPTION } from '../common'

/**
 * 检查用户权限，在/api/admin/下的接口，只能是admin权限的用户才可以使用
 */
@Injectable()
export class CheckAuthority implements BFChainGodEyes.MiddlewareInterface {
    constructor() {}

    middleware = async (ctx: KoaContext, next: KoaNext) => {
        const token = ctx.cookies.get('jwt')
        const userInfo = decode(token as string)
        const apiOption = API_OPTION[ctx.apiTag]
        if (apiOption) {
            let role = 0
            if (userInfo) role = userInfo.role
            if ((role & apiOption.auth) !== apiOption.auth) {
                throw new Error('permission denied')
            }
        }
        ctx.userInfo = userInfo
        await next()
    }
}
