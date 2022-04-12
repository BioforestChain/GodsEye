import { Injectable } from "@bfchain/util";
import { configHelper } from "./config/configHelper";
import { logger } from "../logger";
import { LarkHelper } from "./larkHelper";
import { MailHelper } from "./mailHelper";
import { wrapMessage } from "./wrapResult";
import { format } from "util";

/**
 * 记录操作并发出相关消息
 */
@Injectable()
export class LogOpHelper {
    constructor(private __larkHelper: LarkHelper, private __mailHelper: MailHelper) {}
    preLog() {
        return `${new Date().toLocaleString()}`;
    }
    /**
     * 发送消息至飞书
     */
    loginMessage(username: string, version: string) {
        let msg = `${this.preLog()} ${username} 使用app-[${version}]登录了上帝之眼${configHelper.version}`;
        logger.info(msg);
        this.__larkHelper.emit("sendMsg", msg);
    }
    /**
     * 根据操作类型，打印日志，并向飞书发送消息提醒
     */
    logOp(ctx: KoaContext, opType: string, emails?: string[], respData?: BFChainGodEyes.ApiRetData, exContent?: string) {
        const userInfo = ctx.userInfo!;
        let msg = `${this.preLog()} ${userInfo.name} 执行了 ${opType}`;
        if (respData) {
            if (respData.failCount === 0 && respData.successCount === 0) return;
            msg += ` ${wrapMessage(respData)}`;
        }
        if (exContent) msg += format(exContent);
        logger.info(msg);
        //飞书
        this.__larkHelper.emit("sendMsg", msg);
        //邮件
        if (emails) {
            for (const email of emails) {
                this.__mailHelper.sendNoticeMail(email, msg);
            }
        }
    }

    /**
     * 链管理员变更通知
     */
    changeManager(ctx: KoaContext, userInfos: { email: string; name: string; magics: string[] }[]) {
        const userInfo = ctx.userInfo!;
        let msg = `${this.preLog()} ${userInfo.name} 执行了 绑定链操作成功`;
        for (const userInfo of userInfos) {
            const subMsg = `${userInfo.name} : [ ${userInfo.magics.join(",")} ]`;
            this.__mailHelper.sendNoticeMail(userInfo.email, subMsg);
            msg += subMsg + "\n";
        }
        logger.info(msg);
        this.__larkHelper.emit("sendMsg", msg);
    }

    /**
     * 通用通知
     */
    commonNotice(msg: string, emails: string[]) {
        logger.info(msg);
        for (const email of emails) {
            this.__mailHelper.sendNoticeMail(email, msg);
        }
        this.__larkHelper.emit("sendMsg", msg);
    }
}
