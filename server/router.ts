// @ts-ignore
import KoaRouter from 'koa-router'
import { Injectable } from '@bfchain/util'
import { BaseOp } from './routes/baseOp'
import { LocalOp } from './routes/localOp'
import { RemoteOp } from './routes/remoteOp'
import { API_OPTION, HTTP_METHODS } from './common'
import { BFChainGodEyes } from './typings/types'

@Injectable()
export class Router {
    private __koaRouter: KoaRouter = new KoaRouter()

    constructor(private __baseOp: BaseOp, private __localOp: LocalOp, private __remoteOp: RemoteOp) {
        const apiEntries: BFChainGodEyes.IAPIRouteEntry[] = []
        const mapRoute = (instance: Object) => {
            const prototype = Object.getPrototypeOf(instance)
            const methodNames = Object.getOwnPropertyNames(prototype).filter(item => item !== 'constructor' && typeof prototype[item] === 'function')
            const resultArr = []
            for (const methodName of methodNames) {
                const fn = prototype[methodName] as Function
                const apiTag = Reflect.getMetadata('apiTag', fn)
                if (API_OPTION[apiTag as BFChainGodEyes.API_TAGS])
                    resultArr.push({ urlOption: API_OPTION[apiTag as BFChainGodEyes.API_TAGS], handler: fn.bind(instance) })
            }
            return resultArr
        }
        apiEntries.push(...mapRoute(this.__baseOp), ...mapRoute(this.__localOp), ...mapRoute(this.__remoteOp))
        let r = this.__koaRouter
        // this will route versioned or non-versioned api path to corresponding handler
        // if `version` field is not specified , version part of generated path will discard
        // this exists to be compatible with former version
        // this entry {version:"v1" , path:"/help" ...} will generate path like `/api/v1/help`
        apiEntries.forEach(x => {
            const path = x.urlOption.path
            const method = x.urlOption.method
            r = r[method](path, x.handler)
        })
        this.__koaRouter = r
    }

    getKoaRouter() {
        return this.__koaRouter
    }
}
