import { CheckModel } from "./CheckModel";
import { Injectable } from "@bfchain/util";
import { STATUS_CODE } from "../../helpers/common";
import { ParameterizedContext, DefaultState, DefaultContext } from "koa";

/**
 * 检查参数的中间件,部分接口可能通过formdata传输数据,这种情况下这个中间件要放在koa-body之后,因此没有注册未全局中间件
 */
@Injectable()
export class CheckArgs implements BFChainGodEyes.MiddlewareInterface {
    constructor(private _checkModel: CheckModel) {}

    middleware = async (ctx: KoaContext, next: KoaNext) => {
        const targetUrl = ctx.originalUrl;
        if (this._urlRuleObject[targetUrl]) {
            await this._urlRuleObject[targetUrl](ctx);
        }
        await next();
    };

    private async _check(model: string, ctx: KoaContext) {
        const args = ctx.request.body || {};
        const ruleConfig = this._checkModel.model[model];
        if (!ruleConfig) return;
        for (const key in ruleConfig) {
            const checkFunction = ruleConfig[key];
            const argValue = args[key];
            try {
                await checkFunction(argValue);
            } catch (e) {
                if (typeof e !== "string") {
                    ctx.status = STATUS_CODE.SERVER_ERR;
                    throw e;
                }
                ctx.status = STATUS_CODE.BAD_REQUEST;
                throw `${key} ${e}`;
            }
        }
    }

    private _urlRuleObject: {
        [url: string]: (ctx: ParameterizedContext<DefaultState, DefaultContext>) => Promise<void>;
    } = {
        "/api/admin/upload": async (ctx: KoaContext) => {
            const args = ctx.request.body || {};
            args.type = Number(args.type);
            args.use = Number(args.use);
            await this._check("package", ctx);
        },
    };
}
