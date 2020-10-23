import { Injectable } from '@bfchain/util'
import { configHelper } from '../config/configHelper'
import { logger } from '../../logger'
import { WsManager } from './wsManager'
import { CHAIN_API_PATH, RESPONSE_CODE } from '../../common'
import { CustomError } from '../moduleError/customError'

@Injectable()
export class NodeManageApi {
    constructor(private __wsManager: WsManager) {}

    /**
     * 向节点发请求
     * @param hostname
     * @param data
     * @param api
     */
    async request(hostname: string, port: number, data: any, api: CHAIN_API_PATH) {
        try {
            const socket = await this.__wsManager.getSocket(hostname, port)
            const result = await this.__wsManager.socketEmit(socket, api, data, hostname, port)
            logger.debug(`request node ${api}`, result)
            return result
        } catch (e) {
            throw new CustomError(RESPONSE_CODE.NODE_COMMUNICATION_ERROR, e.message || e)
        }
    }

    async setDelegate(
        hostname: string,
        port: number,
        secrets: {
            key: string
            secondKey?: string
        }[],
        systemKey: string
    ) {
        if (secrets.length === 1) {
            const secret = secrets[0]
            const args: {
                systemKey: string
                cryptoSecret: string
                secondSecret?: string
            } = { systemKey, cryptoSecret: secret.key }
            if (secret.secondKey) args['secondSecret'] = secret.secondKey
            const result = await this.request(hostname, port, args, CHAIN_API_PATH.BINDING_ACCOUNT)
            return [result]
        } else {
            const promiseArr = []
            for (let secret of secrets) {
                const args: {
                    systemKey: string
                    cryptoSecret: string
                    secondSecret?: string
                } = { systemKey, cryptoSecret: secret.key }
                if (secret.secondKey) args['secondSecret'] = secret.secondKey
                promiseArr.push(this.request(hostname, port, args, CHAIN_API_PATH.SET_SYSTEM_DELEGATE_MULTI))
            }
            return await Promise.all(promiseArr)
        }
    }
}
