import { Injectable } from '@bfchain/util'
import { configHelper } from '../config/configHelper'
import { logger } from '../../logger'
import { WsManager } from './wsManager'
import { CHAIN_API_PATH } from '../../common'
import { cryptoUtil } from '../utils/cryptoUtil'

@Injectable()
export class NodeManageApi {
    constructor(private __wsManager: WsManager) {}

    /**
     * 向节点发请求
     * @param ip
     * @param data
     * @param api
     */
    async request(ip: string,port:number, data: any, api: CHAIN_API_PATH) {
        const socket = await this.__wsManager.getSocket(ip,port)
        const result = await this.__wsManager.socketEmit(socket, api, data, ip,port)
        return result
    }

    async setDelegate(ip: string,port:number, secrets: string[], systemKey: string) {
        if (secrets.length === 1) {
            const result = await this.request(ip,port, { systemKey, cryptoSecret: secrets[0] }, CHAIN_API_PATH.BINDING_ACCOUNT)
            return [result]
        } else {
            const promiseArr = []
            for (let secret of secrets) {
                promiseArr.push(this.request(ip,port, { systemKey, cryptoSecret: secret }, CHAIN_API_PATH.SET_SYSTEM_DELEGATE_MULTI))
            }
            return await Promise.all(promiseArr)
        }
    }
}
