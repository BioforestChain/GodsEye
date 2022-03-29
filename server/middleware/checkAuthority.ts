import { Injectable } from "@bfchain/util";
import { API_OPTION, RESPONSE_CODE, HTTP_STATUS_CODE } from "../common";
import { InterfaceAuthDB } from "../db/interfaceAuthDB";
import { CacheHelper } from "../helpers/cacheHelper";
import { CustomError } from "../helpers/moduleError/customError";
import { logger } from "../logger";
import { IInterface } from "../typings/interface";

/**
 * 检查用户权限，在/api/admin/下的接口，只能是admin权限的用户才可以使用
 */
@Injectable()
export class CheckAuthority implements BFChainGodEyes.MiddlewareInterface {
    constructor(private __cacheHelper: CacheHelper, private __InterfaceAuthDB: InterfaceAuthDB) { }

    middleware = async (ctx: KoaContext, next: KoaNext) => {
        const cacheName = CacheHelper.NAMES.USER_INTERFACE_AUTH;
        let interfaceArr = this.__cacheHelper.getData(cacheName);
        // 没有缓存或者过期 ->到数据库拿
        if (interfaceArr === undefined) {
            await this.__InterfaceAuthDB.listInterface();
        }
        let apiOption = null;
        // 防止重启后端拿不到数据
        try {
            apiOption = interfaceArr[ctx.apiTag]
        } catch {
            await this.__InterfaceAuthDB.listInterface();
            let interfaceArr = this.__cacheHelper.getData(cacheName);
            apiOption = interfaceArr[ctx.apiTag];
        }
        if (apiOption) {
            if (apiOption.auth !== 0) {
                let role = 0;
                if (ctx.userInfo) role = ctx.userInfo.role;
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
