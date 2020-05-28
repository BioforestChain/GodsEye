import { CheckModel } from "./CheckModel";
import { Injectable } from "@bfchain/util";
import { STATUS_CODE, VERSION_TYPE } from "../../common";
import * as fs from "fs";
import { ParameterizedContext, DefaultState, DefaultContext } from "koa";
import { logger } from "../../logger";

/**
 * 检查参数的中间件,部分接口可能通过formdata传输数据,这种情况下这个中间件要放在koa-body之后,因此没有注册未全局中间件
 */
@Injectable()
export class CheckArgs implements BFChainGodEyes.MiddlewareInterface {
    constructor(private _checkModel: CheckModel) {}

    middleware = async (ctx: KoaContext, next: KoaNext) => {
        const targetUrl = ctx.originalUrl;
        const method = ctx.method;
        const model = `${method}_${targetUrl}`;
        if (this._checkModel.model[model]) {
            let args = {};
            if (this._specialHandleApi[model]) {
                args = await this._specialHandleApi[model](ctx);
            } else {
                if (method === "GET") {
                    args = ctx.request.query || {};
                } else {
                    args = ctx.request.body || {};
                }
            }
            await this._check(model, args, ctx);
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
                if (this._specialErrorHandleApi[model]) {
                    await this._specialErrorHandleApi[model](ctx, e);
                }
                if (typeof e !== "string") {
                    ctx.status = STATUS_CODE.SERVER_ERR;
                    throw e;
                }
                ctx.status = STATUS_CODE.BAD_REQUEST;
                throw `${key}: ${e}`;
            }
        }
    }

    private _specialHandleApi: {
        [url: string]: (ctx: ParameterizedContext<DefaultState, DefaultContext>) => Promise<object>;
    } = {
        "POST_/api/admin/upload": async (ctx: KoaContext) => {
            const args = ctx.request.body || {};
            args.type = Math.floor(args.type);
            args.use = Math.floor(args.use);
            args.height = Math.floor(args.height);
            if (args.type === VERSION_TYPE.NORMAL) args.height = 0;
            return args;
        },
    };

    private _specialErrorHandleApi: {
        [url: string]: (ctx: ParameterizedContext<DefaultState, DefaultContext>, err: Error) => Promise<any>;
    } = {
        "POST_/api/admin/upload": async (ctx: KoaContext, err: Error) => {
            if (ctx.request.files) {
                for (const filename in ctx.request.files) {
                    const file = ctx.request.files[filename];
                    logger.info(`delete upload file when check args ${file.path}`)
                    if (fs.existsSync(file.path)) fs.unlinkSync(file.path);
                }
            }
        },
    };
}
