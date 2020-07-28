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
            { urlOption: API_OPTION.LOGIN, handler: this.__baseOp.login },
            { urlOption: API_OPTION.LOGOUT, handler: this.__baseOp.logout },
            { urlOption: API_OPTION.SHUTDOWN, handler: this.__baseOp.shutDown },
            { urlOption: API_OPTION.ADD_USER, handler: this.__baseOp.addUser },
            { urlOption: API_OPTION.GET_VERIFICATION_CODE, handler: this.__baseOp.getVerificationCode },
            { urlOption: API_OPTION.VERIFY_VERIFICATION_CODE, handler: this.__baseOp.verifyCode },
            { urlOption: API_OPTION.RESET_USER_PASSWORD, handler: this.__baseOp.resetUserPassword },
            { urlOption: API_OPTION.DELETE_USER, handler: this.__baseOp.deleteUser },
            { urlOption: API_OPTION.GET_USER_LIST, handler: this.__baseOp.getUserList },
            { urlOption: API_OPTION.GET_USER, handler: this.__baseOp.getUser },
            { urlOption: API_OPTION.CHANGE_USER_PASSWORD, handler: this.__baseOp.changeUserPassword },
            { urlOption: API_OPTION.GET_SERVER_BASE_INFO, handler: this.__baseOp.getServerBaseInfo },

            { urlOption: API_OPTION.ADD_CHAIN, handler: this.__localOp.addChain },
            { urlOption: API_OPTION.GET_CHAIN_LIST, handler: this.__localOp.getChainList },
            // { urlOption: API_OPTION.GET_CHAIN, handler: this.__localOp.getChain },
            { urlOption: API_OPTION.DELETE_CHAIN, handler: this.__localOp.deleteChain },

            // { method: 'get', path: '/help', handler: this.__baseOp.help },
            // { method: 'get', path: '/userInfo', handler: this.__baseOp.userInfo },
            // { method: 'get', path: '/getNetType', handler: this.__baseOp.getNetType },
            // { method: 'get', path: '/cancelShutDown', handler: this.__baseOp.cancelShutDown },
            // { method: 'get', path: '/version', handler: this.__localOp.getVersion },
            // { method: 'put', path: '/admin/version', handler: this.__localOp.updateVersion },
            // { method: 'delete', path: '/admin/version', handler: this.__localOp.deleteVersion },
            // { method: 'get', path: '/version/query', handler: this.__localOp.queryVersion },
            // { method: 'get', path: '/package', handler: this.__localOp.getPackage },
            // { method: 'post', path: '/admin/upload', handler: this.__localOp.postPackage },
            // { method: 'post', path: '/admin/nodeInfo', handler: this.__localOp.insertNodeInfo },
            // { method: 'put', path: '/admin/nodeInfo', handler: this.__localOp.updateNodeInfo },
            // { method: 'get', path: '/admin/nodeInfo', handler: this.__localOp.queryNodeInfo },
            // { method: 'delete', path: '/admin/nodeInfo', handler: this.__localOp.deleteNodeInfo },
            // { method: 'post', path: '/admin/nodeInfo/upload', handler: this.__localOp.uploadNodeInfo },
            // { method: 'post', path: '/user/bindingAccount', handler: this.__remoteOp.bindingAccount },
            // { method: 'post', path: '/user/setSystemConfig', handler: this.__remoteOp.setSystemConfig },
            // { method: 'post', path: '/user/getSystemConfig', handler: this.__remoteOp.getSystemConfig },
            // { method: 'post', path: '/admin/setSystemKey', handler: this.__remoteOp.setSystemKey },
            // { method: 'put', path: '/admin/nodeAdmin', handler: this.__remoteOp.setNodeAdmin },
            // { method: 'post', path: '/admin/nodeAdmin', handler: this.__remoteOp.getNodeAdmin },
            // { method: 'post', path: '/admin/nodeAdmin/upload', handler: this.__remoteOp.uploadNodeAdmin },
        ]
        let r = this.__koaRouter
        // this will route versioned or non-versioned api path to corresponding handler
        // if `version` field is not specified , version part of generated path will discard
        // this exists to be compatible with former version
        // this entry {version:"v1" , path:"/help" ...} will generate path like `/api/v1/help`
        apiEntries.forEach(x => {
            const path = x.urlOption.path
            switch (x.urlOption.method) {
                case HTTP_METHODS.GET:
                    r = r.get(path, x.handler)
                    break
                case HTTP_METHODS.POST:
                    r = r.post(path, x.handler)
                    break
                case HTTP_METHODS.DELETE:
                    r = r.delete(path, x.handler)
                    break
                case HTTP_METHODS.PUT:
                    r = r.put(path, x.handler)
                    break
            }
        })
        this.__koaRouter = r
    }

    getKoaRouter() {
        return this.__koaRouter
    }
}
