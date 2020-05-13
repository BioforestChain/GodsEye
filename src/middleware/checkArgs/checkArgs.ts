import { CheckModel } from "./CheckModel";
import { Injectable } from "@bfchain/util";
import { STATUS_CODE } from "../../helpers/common";
import { VERSION_TYPE } from "../../models/dict";
import { ParameterizedContext, DefaultState, DefaultContext } from "koa";

/**
 * 检查参数的中间件,部分接口可能通过formdata传输数据,这种情况下这个中间件要放在koa-body之后,因此没有注册未全局中间件
 */
@Injectable()
export class CheckArgs implements BFChainGodEyes.MiddlewareInterface {
    constructor(private _checkModel: CheckModel) {}

    middleware = async (ctx: KoaContext, next: KoaNext) => {
        const targetUrl = ctx.originalUrl;
        const method = ctx.method;
        const key = `${method}_${targetUrl}`;
        if (this._urlRuleObject[key]) {
            await this._urlRuleObject[key](ctx);
        }
        await next();
    };

    private async _check(model: string, args: { [key: string]: any }, ctx: KoaContext) {
        const ruleConfig = this._checkModel.model[model];
        if (!ruleConfig) return;
        for (const key in ruleConfig) {
            const { checkFunction, optional } = ruleConfig[key];
            const argValue = args[key];
            //如果参数未定义并且不是可选的,抛出错误
            if (argValue === undefined && optional !== true) {
                ctx.status = STATUS_CODE.BAD_REQUEST;
                throw `${key}: is necessary`;
            }
            try {
                await checkFunction(argValue);
            } catch (e) {
                if (typeof e !== "string") {
                    ctx.status = STATUS_CODE.SERVER_ERR;
                    throw e;
                }
                ctx.status = STATUS_CODE.BAD_REQUEST;
                throw `${key}: ${e}`;
            }
        }
    }

    private _urlRuleObject: {
        [url: string]: (ctx: ParameterizedContext<DefaultState, DefaultContext>) => Promise<void>;
    } = {
        "POST_/api/admin/upload": async (ctx: KoaContext) => {
            const args = ctx.request.body || {};
            args.type = Math.floor(args.type);
            args.use = Math.floor(args.use);
            args.height = Math.floor(args.height);
            if (args.type === VERSION_TYPE.NORMAL) args.height = 0;
            await this._check("POST_/api/admin/upload", args, ctx);
        },
        "PUT_/api/admin/version": async (ctx: KoaContext) => {
            const args = ctx.request.body || {};
            await this._check("PUT_/api/admin/version", args, ctx);
        },
        "DELETE_/api/admin/version": async (ctx: KoaContext) => {
            const args = ctx.request.body || {};
            await this._check("DELETE_/api/admin/version", args, ctx);
        },
        "POST_/api/admin/nodeInfo": async (ctx: KoaContext) => {
            const args = ctx.request.body || {};
            await this._check("POST_/api/admin/nodeInfo", args, ctx);
        },
        "PUT_/api/admin/nodeInfo": async (ctx: KoaContext) => {
            const args = ctx.request.body || {};
            await this._check("PUT_/api/admin/nodeInfo", args, ctx);
        },
        "DELETE_/api/admin/nodeInfo": async (ctx: KoaContext) => {
            const args = ctx.request.body || {};
            await this._check("DELETE_/api/admin/nodeInfo", args, ctx);
        },
    };
}
