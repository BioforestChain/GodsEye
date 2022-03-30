import { Injectable } from "@bfchain/util";
import { API_OPTION, RESPONSE_CODE, HTTP_STATUS_CODE } from "../common";
import { InterfaceAuthDB } from "../db/interfaceAuthDB";
import { CacheHelper } from "../helpers/cacheHelper";
import { CustomError } from "../helpers/moduleError/customError";
import { logger } from "../logger";

/**
 * 检查用户权限，在/api/admin/下的接口，只能是admin权限的用户才可以使用
 */
@Injectable()
export class CheckAuthority implements BFChainGodEyes.MiddlewareInterface {
    constructor(private __cacheHelper: CacheHelper, private __InterfaceAuthDB: InterfaceAuthDB) {}
    readonly USER_INTERFACE_AUTH = "USER_INTERFACE_AUTH";
    middleware = async (ctx: KoaContext, next: KoaNext) => {
        let interfaceArr = this.__cacheHelper.getData(this.USER_INTERFACE_AUTH);
        // 没有缓存或者过期 ->到数据库拿
        if (interfaceArr === undefined) {
            await this.__InterfaceAuthDB.listInterface();
            interfaceArr = this.__cacheHelper.getData(this.USER_INTERFACE_AUTH);
            if (interfaceArr === undefined) {
                logger.error(`can not get interface auth.`);
                throw new CustomError(RESPONSE_CODE.ERROR);
            }
        }
        let apiOption: BFChainGodEyes.InterfaceAuth = interfaceArr[ctx.apiTag];
        if (apiOption) {
            if (apiOption.auth !== 0) {
                // 这里接口已经需要权限了，如果没有带userInfo 那么就是未登录状态
                if (!ctx.userInfo) {
                    console.log(apiOption.interfaceName);
                    throw new CustomError(RESPONSE_CODE.NOT_LOG_IN);
                }
                let role = ctx.userInfo.role;
                if ((role & apiOption.auth) !== role) {
                    logger.debug(`CheckAuthority: ${ctx.apiTag} ${role},${apiOption.auth}`);
                    ctx.status = HTTP_STATUS_CODE.PERMISSION_DENIED;
                    throw new CustomError(RESPONSE_CODE.PERMISSION_DENIED);
                }
            }
        }
        await next();
    };
}
