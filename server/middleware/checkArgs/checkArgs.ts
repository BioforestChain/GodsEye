import { CheckModel } from "./checkModel";
import { Injectable } from "@bfchain/util";
import { CustomError } from "../../helpers/moduleError/customError";
import { HTTP_STATUS_CODE, RESPONSE_CODE } from "../../common";
import { RuleCheckOption } from "./ruleCheckOption";
import { logger } from "../../logger";
import * as fs from "fs";

@Injectable()
export class CheckArgs implements BFChainGodEyes.MiddlewareInterface {
    constructor(private _checkModel: CheckModel) {}

    middleware = async (ctx: KoaContext, next: KoaNext) => {
        const method = ctx.method;
        const apiTag = ctx.apiTag as BFChainGodEyes.API_TAGS;
        if (this._checkModel.model[apiTag]) {
            let args = {};
            if (this._specialHandleApi[apiTag]) {
                args = await this._specialHandleApi[apiTag]!(ctx);
            } else {
                if (method === "GET") {
                    args = ctx.request.query || {};
                } else {
                    args = ctx.request.body || {};
                }
            }
            await this._sendToCheck(apiTag, args, ctx);
        }
        await next();
    };

    private async _check(ruleConfig: BFChainGodEyes.RuleOption, args: { [key: string]: any }, parentKey: string = "") {
        for (const key in ruleConfig) {
            const subRuleConfig = ruleConfig[key];
            const argValue = args[key];
            const newParentKey = parentKey ? parentKey + "." : parentKey;
            if (subRuleConfig instanceof RuleCheckOption) {
                //如果是最低级
                const { checkFunctionArray, errCodeArray, optional } = subRuleConfig as BFChainGodEyes.RuleCheckOption;
                if (argValue === undefined) {
                    //如果该参数没传值
                    if (optional === true) continue; //为可选,则跳过
                    //不为可选,则报错
                    const errorMessgae = `${newParentKey}${key}: is necessary`;
                    if (errCodeArray && errCodeArray.length) throw new CustomError(errCodeArray[0], errorMessgae);
                    throw new CustomError(RESPONSE_CODE.COMMON_REQUEST_ARGS_UNQUALIFIED, errorMessgae);
                } else {
                    let i = 0;
                    try {
                        for (; i < checkFunctionArray.length; i++) {
                            const checkFunction = checkFunctionArray[i];
                            await checkFunction(argValue);
                        }
                    } catch (e) {
                        //string类型的错误是检查参数的流程错误
                        //不是检查参数的流程报错的话,直接抛给外层
                        if (typeof e !== "string") throw e;
                        const errorMessgae = `${newParentKey}${key} ${e}`;
                        if (errCodeArray && errCodeArray.length) throw new CustomError(errCodeArray[i], errorMessgae);
                        throw new CustomError(RESPONSE_CODE.COMMON_REQUEST_ARGS_UNQUALIFIED, errorMessgae);
                    }
                }
            } else {
                //如果还有低层,递归之
                await this._check(subRuleConfig as BFChainGodEyes.RuleOption, argValue, newParentKey + key);
            }
        }
    }

    private async _sendToCheck(model: BFChainGodEyes.API_TAGS, args: { [key: string]: any }, ctx: KoaContext) {
        const ruleConfig = this._checkModel.model[model];
        if (!ruleConfig) return;
        try {
            // logger.debug(args);
            await this._check(ruleConfig, args, "");
        } catch (e) {
            if (this._specialErrorHandleApi[model]) {
                await this._specialErrorHandleApi[model]!(ctx, e);
            }
            if (e instanceof CustomError === false) {
                ctx.status = HTTP_STATUS_CODE.SERVER_ERR;
                throw e;
            }
            ctx.status = HTTP_STATUS_CODE.BAD_REQUEST;
            throw e;
        }
    }

    private _specialHandleApi: {
        [apiTag in BFChainGodEyes.API_TAGS]?: (ctx: KoaContext) => Promise<object>;
    } = {
        ADD_CHAIN: async (ctx: KoaContext) => {
            return Object.assign(ctx.request.files, ctx.request.body, {});
        },
        ANALYZE_ASSETS: async (ctx: KoaContext) => {
            const args = ctx.request.query || {};
            if (args.limit) args.limit = Number(args.limit);
            if (args.offset) args.offset = Number(args.offset);
            args.startHeight = Number(args.startHeight);
            args.endHeight = Number(args.endHeight);
            args.localDB = args.localDB === "true" ? true : false;
            return args;
        },
        ANALYZE_AWARD_DETAIL: async (ctx: KoaContext) => {
            const args = ctx.request.query || {};
            if (args.limit) args.limit = Number(args.limit);
            if (args.offset) args.offset = Number(args.offset);
            args.startHeight = Number(args.startHeight);
            args.endHeight = Number(args.endHeight);
            args.localDB = args.localDB === "true" ? true : false;
            return args;
        },
        ANALYZE_DROP_BLOCK: async (ctx: KoaContext) => {
            const args = ctx.request.query || {};
            if (args.limit) args.limit = Number(args.limit);
            if (args.offset) args.offset = Number(args.offset);
            args.startHeight = Number(args.startHeight);
            args.endHeight = Number(args.endHeight);
            args.localDB = args.localDB === "true" ? true : false;
            return args;
        },
        ANALYZE_QUERY_TRANSACTION: async (ctx: KoaContext) => {
            const args = ctx.request.query || {};
            if (args.limit) args.limit = Number(args.limit);
            if (args.offset) args.offset = Number(args.offset);
            args.startHeight = Number(args.startHeight);
            args.endHeight = Number(args.endHeight);
            args.localDB = args.localDB === "true" ? true : false;
            return args;
        },
        ANALYZE_AWARD: async (ctx: KoaContext) => {
            const args = ctx.request.query || {};
            if (args.limit) args.limit = Number(args.limit);
            if (args.offset) args.offset = Number(args.offset);
            args.startRound = Number(args.startRound);
            args.endRound = Number(args.endRound);
            args.localDB = args.localDB === "true" ? true : false;
            return args;
        },
        ANALYZE_GET_CHAIN_HEIGHT: async (ctx: KoaContext) => {
            const args = ctx.request.query || {};
            args.localDB = args.localDB === "true" ? true : false;
            return args;
        },
        ANALYZE_SOURCE_TRANSACTION: async (ctx: KoaContext) => {
            const args = ctx.request.query || {};
            args.localDB = args.localDB === "true" ? true : false;
            return args;
        },
        UPLOAD_PACKAGE: async (ctx: KoaContext) => {
            const args = ctx.request.body;
            args.packageType = Number(args.packageType);
            args.versionType = Number(args.versionType);
            args.use = Number(args.use);
            args.height = Number(args.height);
            const files = ctx.request.files || {};
            if (files.packageFiles && Object.prototype.toString.call(files.packageFiles) !== "[object Array]") files.packageFiles = [files.packageFiles] as any;
            if (files.pictures && Object.prototype.toString.call(files.pictures) !== "[object Array]") files.pictures = [files.pictures] as any;
            return Object.assign(ctx.request.files, ctx.request.body, {});
        },
        GET_VERSION: async (ctx: KoaContext) => {
            const args = ctx.request.query || {};
            if (args.use) args.use = Number(args.use);
            return args;
        },
        GET_LATEST_VERSION: async (ctx: KoaContext) => {
            const args = ctx.request.query || {};
            if (args.use) args.use = Number(args.use);
            return args;
        },
        GET_CHAIN_LIST: async (ctx: KoaContext) => {
            const args = ctx.request.query || {};
            if (args.limit) args.limit = Number(args.limit);
            if (args.offset) args.offset = Number(args.offset);
            return args;
        },
        GET_VERSION_LIST: async (ctx: KoaContext) => {
            const args = ctx.request.query || {};
            if (args.limit) args.limit = Number(args.limit);
            if (args.offset) args.offset = Number(args.offset);
            return args;
        },
        GET_AUTHORIZE_RECORD: async (ctx: KoaContext) => {
            const args = ctx.request.query || {};
            if (args.limit) args.limit = Number(args.limit);
            if (args.offset) args.offset = Number(args.offset);
            return args;
        },
        // SET_MAIL_SEND_CONFIG: async (ctx: KoaContext) => {
        //     const args = ctx.request.body || {}
        //     if (args.port) args.port = Number(args.port)
        //     return args
        // },
        GET_SCHEDULED_TASK_LIST: async (ctx: KoaContext) => {
            const args = ctx.request.query || {};
            if (args.limit) args.limit = Number(args.limit);
            if (args.offset) args.offset = Number(args.offset);
            return args;
        },
        GET_SCHEDULED_TASK_RECORD: async (ctx: KoaContext) => {
            const args = ctx.request.query || {};
            if (args.limit) args.limit = Number(args.limit);
            if (args.offset) args.offset = Number(args.offset);
            return args;
        },
        GET_PROFITS_LIST: async (ctx: KoaContext) => {
            const args = ctx.request.query || {};
            if (args.timestamp) args.timestamp = Number(args.timestamp);
            return args;
        },
        GET_NODE_PROFITS_LIST: async (ctx: KoaContext) => {
            const args = ctx.request.query || {};
            if (args.timestamp) args.timestamp = Number(args.timestamp);
            return args;
        },
    };

    private _specialErrorHandleApi: {
        [apiTag in BFChainGodEyes.API_TAGS]?: (ctx: KoaContext, err: Error) => Promise<any>;
    } = {
        ADD_CHAIN: async (ctx: KoaContext, err: Error) => {
            if (ctx.request.files) {
                for (const filename in ctx.request.files) {
                    const fileDatas = ctx.request.files[filename];
                    if (fileDatas instanceof Array) {
                        fileDatas.map((file) => {
                            logger.debug(`delete upload file when check args ${file.path}`);
                            if (fs.existsSync(file.path)) {
                                fs.unlinkSync(file.path);
                            }
                        });
                    } else {
                        logger.debug(`delete upload file when check args ${fileDatas.path}`);
                        if (fs.existsSync(fileDatas.path)) {
                            fs.unlinkSync(fileDatas.path);
                        }
                    }
                }
            }
        },
        UPLOAD_PACKAGE: async (ctx: KoaContext, err: Error) => {
            if (ctx.request.files) {
                for (const filename in ctx.request.files) {
                    const fileDatas = ctx.request.files[filename];
                    if (fileDatas instanceof Array) {
                        fileDatas.map((file) => {
                            logger.debug(`delete upload file when check args ${file.path}`);
                            if (fs.existsSync(file.path)) {
                                fs.unlinkSync(file.path);
                            }
                        });
                    } else {
                        logger.debug(`delete upload file when check args ${fileDatas.path}`);
                        if (fs.existsSync(fileDatas.path)) {
                            fs.unlinkSync(fileDatas.path);
                        }
                    }
                }
            }
        },
    };
}
