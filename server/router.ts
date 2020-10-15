// @ts-ignore
import KoaRouter from 'koa-router'
import { Injectable } from '@bfchain/util'
import { BaseOp } from './routes/baseOp'
import { LocalOp } from './routes/localOp'
import { RemoteOp } from './routes/remoteOp'
import { API_OPTION, HTTP_METHODS } from './common'

@Injectable()
export class Router {
    private __koaRouter: KoaRouter = new KoaRouter()

    constructor(private __baseOp: BaseOp, private __localOp: LocalOp, private __remoteOp: RemoteOp) {
        const apiEntries: BFChainGodEyes.IAPIRouteEntry[] = [
            // { urlOption: API_OPTION.LOGIN, handler: this.__baseOp.login },
            // { urlOption: API_OPTION.LOGOUT, handler: this.__baseOp.logout },
            // { urlOption: API_OPTION.SHUTDOWN, handler: this.__baseOp.shutDown },
            // { urlOption: API_OPTION.ADD_USER, handler: this.__baseOp.addUser },
            // { urlOption: API_OPTION.GET_VERIFICATION_CODE, handler: this.__baseOp.getVerificationCode },
            // { urlOption: API_OPTION.VERIFY_VERIFICATION_CODE, handler: this.__baseOp.verifyCode },
            // { urlOption: API_OPTION.RESET_USER_PASSWORD, handler: this.__baseOp.resetUserPassword },
            // { urlOption: API_OPTION.DELETE_USER, handler: this.__baseOp.deleteUser },
            // { urlOption: API_OPTION.DELETE_USER_BATCH, handler: this.__baseOp.deleteUserBatch },
            // { urlOption: API_OPTION.GET_USER_LIST, handler: this.__baseOp.getUserList },
            // { urlOption: API_OPTION.GET_USER, handler: this.__baseOp.getUser },
            // { urlOption: API_OPTION.CHANGE_USER_PASSWORD, handler: this.__baseOp.changeUserPassword },
            // { urlOption: API_OPTION.GET_SERVER_BASE_INFO, handler: this.__baseOp.getServerBaseInfo },
            // { urlOption: API_OPTION.SET_MAIL_SEND_CONFIG, handler: this.__baseOp.setEmailSendService },
            // { urlOption: API_OPTION.ADD_CHAIN, handler: this.__localOp.addChain },
            // { urlOption: API_OPTION.GET_CHAIN_LIST, handler: this.__localOp.getChainList },
            // // { urlOption: API_OPTION.GET_CHAIN, handler: this.__localOp.getChain },
            // { urlOption: API_OPTION.DELETE_CHAIN, handler: this.__localOp.deleteChain },
            // { urlOption: API_OPTION.GET_CHAIN_CUSTOM_CONFIG, handler: this.__localOp.getChainCustomConfig },
            // { urlOption: API_OPTION.SET_CHAIN_CUSTOM_CONFIG, handler: this.__localOp.setChainCustomConfig },
            // { urlOption: API_OPTION.BIND_CHAIN, handler: this.__localOp.bindChainBatch },
            // { urlOption: API_OPTION.UNBIND_CHAIN, handler: this.__localOp.unbindChainBatch },
            // { urlOption: API_OPTION.UPLOAD_PACKAGE, handler: this.__localOp.postPackage },
            // { urlOption: API_OPTION.DELETE_VERSION, handler: this.__localOp.deleteVersion },
            // { urlOption: API_OPTION.GET_VERSION_LIST, handler: this.__localOp.getVersionList },
            // { urlOption: API_OPTION.GET_VERSION, handler: this.__localOp.getVersion },
            // { urlOption: API_OPTION.GET_LATEST_VERSION, handler: this.__localOp.getLatestVersion },
            // { urlOption: API_OPTION.GET_PACKAGE, handler: this.__localOp.getPackage },
            // { urlOption: API_OPTION.GET_VERSION_IMAGE, handler: this.__localOp.getVersionImage },
            // { urlOption: API_OPTION.GET_LATEST_CHAIN_DATA_INFO, handler: this.__localOp.getLatestChainDataInfo },
            // { urlOption: API_OPTION.IMPORT_CHAIN_DATA, handler: this.__localOp.importChainData },
            // { urlOption: API_OPTION.ANALYZE_ASSETS, handler: this.__localOp.analyzeAssets },
            // { urlOption: API_OPTION.ANALYZE_AWARD_DETAIL, handler: this.__localOp.analyzeAwardDetail },
            // { urlOption: API_OPTION.ANALYZE_DROP_BLOCK, handler: this.__localOp.analyzeDropBlock },
            // { urlOption: API_OPTION.ANALYZE_QUERY_TRANSACTION, handler: this.__localOp.analyzeQueryTransaction },
            // { urlOption: API_OPTION.ANALYZE_AWARD, handler: this.__localOp.analyzeAward },
            // { urlOption: API_OPTION.ANALYZE_GET_CHAIN_HEIGHT, handler: this.__localOp.getChainHeight },
            // { urlOption: API_OPTION.ANALYZE_SOURCE_TRANSACTION, handler: this.__localOp.queryTransactionBySignature },
            // { urlOption: API_OPTION.GET_IMPORT_CHAIN_DATA_STATUS, handler: this.__localOp.getImportStatus },
            // { urlOption: API_OPTION.EXPORT_ANALYZE_DATA_RESULT, handler: this.__localOp.exportChainDataAnalysisResult },
            // { urlOption: API_OPTION.ADD_NODE, handler: this.__remoteOp.addNodeInfo },
            // { urlOption: API_OPTION.ADD_NODE_BATCH, handler: this.__remoteOp.addNodeInfoBatch },
            // { urlOption: API_OPTION.GET_NODE_LIST, handler: this.__remoteOp.getNodeList },
            // { urlOption: API_OPTION.DEL_NODE_BATCH, handler: this.__remoteOp.delNodeBatch },
            // { urlOption: API_OPTION.ADD_IDENTITY, handler: this.__remoteOp.addIdentity },
            // { urlOption: API_OPTION.GET_IDENTITY_LIST, handler: this.__remoteOp.getIdentitieList },
            // { urlOption: API_OPTION.ADD_IDENTITY_BATCH, handler: this.__remoteOp.addIdentityBatch },
            // { urlOption: API_OPTION.GET_IDENTITY_SECRET_BATCH, handler: this.__remoteOp.getIdentitySecerts },
            // { urlOption: API_OPTION.SET_IDENTITY_SECRET_BATCH, handler: this.__remoteOp.setIdentitySecertsAndNodePassword },
            // { urlOption: API_OPTION.BIND_IDENTITY_BATCH, handler: this.__remoteOp.bindingIdentityBatch },
            // { urlOption: API_OPTION.DELETE_IDENTITY_BATCH, handler: this.__remoteOp.delIdentityBatch },
            // { urlOption: API_OPTION.CLOSE_NODE_BATCH, handler: this.__remoteOp.closeNodeBatch },
            // { urlOption: API_OPTION.PROXY_NODE, handler: this.__remoteOp.proxy },
            // { urlOption: API_OPTION.CHANGE_NODE_PASSWORD_BATCH, handler: this.__remoteOp.changePasswordBatch },
        ]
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
            // return methodNames.map(methodName => {
            //     const fn = prototype[methodName] as Function
            //     const apiTag = Reflect.getMetadata('apiTag', fn)
            //     return { urlOption: API_OPTION[apiTag as BFChainGodEyes.API_TAGS], handler: fn }
            // })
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
            // switch (x.urlOption.method) {
            //     case HTTP_METHODS.GET:
            //         r = r.get(path, x.handler)
            //         break
            //     case HTTP_METHODS.POST:
            //         r = r.post(path, x.handler)
            //         break
            //     case HTTP_METHODS.DELETE:
            //         r = r.delete(path, x.handler)
            //         break
            //     case HTTP_METHODS.PUT:
            //         r = r.put(path, x.handler)
            //         break
            // }
        })
        this.__koaRouter = r
    }

    getKoaRouter() {
        return this.__koaRouter
    }
}
