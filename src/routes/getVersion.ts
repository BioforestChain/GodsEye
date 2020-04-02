import { wrapResult, wrapMessage } from "../helpers/wrapResult";
import { STATUS_CODE } from "../helpers/common";
import { GetVersionApi } from "../api/user/getVersionApi";
import { Injectable } from "@bfchain/util";
import { logger } from "../logger";

/**
 * 获取版本信息
 */
@Injectable()
export class GetVersion implements BFChainGodEyes.RouteInterface {

    constructor(private __getVersionApi: GetVersionApi) { }

    execute = async (ctx: KoaContext) => {
        const { version } = ctx.request.query;
        const respData = await this.__getVersionApi.execute(version);

        const msg = `获取版本信息：${wrapMessage(respData)}`;
        logger.printLog(msg);
        ctx.body = wrapResult(STATUS_CODE.OK, "", respData);
    };
}
