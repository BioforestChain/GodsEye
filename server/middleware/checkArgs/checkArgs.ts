import { CheckModel } from './CheckModel'
import { Injectable } from '@bfchain/util'
import { HTTP_STATUS_CODE, VERSION_TYPE } from '../../common'
import * as fs from 'fs'
import { logger } from '../../logger'

@Injectable()
export class CheckArgs implements BFChainGodEyes.MiddlewareInterface {
    constructor(private _checkModel: CheckModel) {}

    middleware = async (ctx: KoaContext, next: KoaNext) => {
        const method = ctx.method
        const apiTag = ctx.apiTag
        if (this._checkModel.model[apiTag]) {
            let args = {}
            if (this._specialHandleApi[apiTag]) {
                args = await this._specialHandleApi[apiTag](ctx)
            } else {
                if (method === 'GET') {
                    args = ctx.request.query || {}
                } else {
                    args = ctx.request.body || {}
                }
            }
            await this._sendToCheck(apiTag, args, ctx)
        }
        await next()
    }

    private async _check(ruleConfig: any, args: { [key: string]: any }, parentKey: string = '') {
        for (const key in ruleConfig) {
            const subRuleConfig = ruleConfig[key]
            const argValue = args[key]
            const newParentKey = parentKey ? parentKey + '.' : parentKey
            if (Object.prototype.toString.call(subRuleConfig) === '[object Array]') {
                const [_checkFunction, optional] = subRuleConfig
                //如果是最低级
                if (argValue === undefined && optional !== true) {
                    throw `${newParentKey}${key}: is necessary`
                }
                try {
                    await _checkFunction(argValue)
                } catch (e) {
                    if (typeof e === 'string') {
                        throw `${newParentKey}${key} ${e}`
                    } else {
                        throw e
                    }
                }
            } else {
                //如果还有低层,递归之
                await this._check(subRuleConfig, argValue, newParentKey + key)
            }
        }
    }

    private async _sendToCheck(model: string, args: { [key: string]: any }, ctx: KoaContext) {
        const ruleConfig = this._checkModel.model[model]
        if (!ruleConfig) return
        try {
            await this._check(ruleConfig, args, '')
        } catch (e) {
            if (this._specialErrorHandleApi[model]) {
                await this._specialErrorHandleApi[model](ctx, e)
            }
            if (typeof e !== 'string') {
                ctx.status = HTTP_STATUS_CODE.SERVER_ERR
                throw e
            }
            ctx.status = HTTP_STATUS_CODE.BAD_REQUEST
            throw e
        }
    }

    private _specialHandleApi: {
        [apiTag: string]: (ctx: KoaContext) => Promise<object>
    } = {
        ADD_CHAIN: async (ctx: KoaContext) => {
            return ctx.request.files || {}
        },
        // 'POST_/api/admin/upload': async (ctx: KoaContext) => {
        //     const args = ctx.request.body || {}
        //     args.type = Math.floor(args.type)
        //     args.use = Math.floor(args.use)
        //     args.height = Math.floor(args.height)
        //     if (args.type === VERSION_TYPE.NORMAL) args.height = 0
        //     return args
        // },
    }

    private _specialErrorHandleApi: {
        [apiTag: string]: (ctx: KoaContext, err: Error) => Promise<any>
    } = {
        // 'POST_/api/admin/upload': async (ctx: KoaContext, err: Error) => {
        //     if (ctx.request.files) {
        //         for (const filename in ctx.request.files) {
        //             const file = ctx.request.files[filename]
        //             logger.info(`delete upload file when check args ${file.path}`)
        //             if (fs.existsSync(file.path)) fs.unlinkSync(file.path)
        //         }
        //     }
        // },
    }
}
