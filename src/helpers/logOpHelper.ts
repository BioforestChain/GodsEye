import { decodeByContext } from "./token";
import { Injectable } from "@bfchain/util";
import { ConfigHelper } from "./config/configHelper";
import { logger } from "../logger";
import { LarkHelper } from "./larkHelper";
import { wrapMessage } from "./wrapResult";

/**
 * 记录操作并发出相关消息
 */
@Injectable()
export class LogOpHelper {
    constructor(private __configHelper: ConfigHelper, private __larkHelper: LarkHelper) {}

    /**
     * 根据操作类型，打印日志，并向飞书发送消息提醒
     */
    logOp(ctx: KoaContext, opType: string, respData?: BFChainGodEyes.ApiRetData) {
        const userInfo = decodeByContext(ctx);
        let msg = `${this.__configHelper.netType}: ${userInfo.name} 执行了 ${opType}`;
        if (respData) {
            msg += ` ${wrapMessage(respData)}`;
        }
        logger.printLog(msg);
        this.__larkHelper.emit("sendMsg", msg);
    }
}
