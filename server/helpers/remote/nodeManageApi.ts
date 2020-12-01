import { Injectable } from '@bfchain/util'
import { logger } from '../../logger'
import { WsManager } from './wsManager'
import { CHAIN_API_PATH, RESPONSE_CODE, SYSTEMVERIFYTYPE, BCF_ERROR_CODE } from '../../common'
import { CustomError } from '../moduleError/customError'

@Injectable('NodeManageApi')
export class NodeManageApi {
    constructor(private __wsManager: WsManager) {}

    /**
     * 向节点发请求
     * @param hostname
     * @param data
     * @param api
     */
    private async _request(hostname: string, port: number, data: any, api: CHAIN_API_PATH) {
        try {
            const socket = await this.__wsManager.getSocket(hostname, port)
            const result = await this.__wsManager.socketEmit(socket, api, data, hostname, port)
            logger.debug(`request node ${api}`, result)
            return result
        } catch (e) {
            throw new CustomError(RESPONSE_CODE.NODE_COMMUNICATION_ERROR, e.message || e)
        }
    }

    /**
     * 请求节点
     * @param hostname
     * @param port
     * @param data
     * @param api
     * @param nodePassword
     * @param gensisBlockSignature
     */
    async request(hostname: string, port: number, data: any, api: CHAIN_API_PATH, gensisBlockSignature: string) {
        await this.isChainMatch(hostname, port, data, gensisBlockSignature)
        return this._request(hostname, port, data, api)
    }

    /**
     * 链是否匹配
     * @param hostname
     * @param port
     * @param data
     * @param gensisBlockSignature
     */
    async isChainMatch(hostname: string, port: number, data: any, gensisBlockSignature: string) {
        const nodeSystemInfo = await this._request(
            hostname,
            port,
            {
                verifyType: SYSTEMVERIFYTYPE.SYSTEM_OWNER,
                verifyKey: data.verifyKey || data.systemKey || data.systemKeyOld || '',
            },
            CHAIN_API_PATH.GET_SYSTEM_NODE_INFO
        )
        if (!nodeSystemInfo.success && nodeSystemInfo.data && nodeSystemInfo.data.code === BCF_ERROR_CODE.SYSTEMKEY_INCORRECT)
            throw new CustomError(RESPONSE_CODE.NODE_PASSWORD_WRONG)
        else if (!nodeSystemInfo.data.nodeInfo || nodeSystemInfo.data.nodeInfo.gensisBlockSignature !== gensisBlockSignature)
            throw new CustomError(RESPONSE_CODE.CHAIN_NOT_MATCH)
    }

    /**
     * 获取高度
     * @param hostname
     * @param port
     * @param gensisBlockSignature
     */
    async getHeight(hostname: string, port: number, password: string, gensisBlockSignature: string) {
        const lsb = await this.request(hostname, port, { verifyKey: password }, CHAIN_API_PATH.GET_LAST_BLOCK, gensisBlockSignature)
        if (!lsb.success) throw new Error('get node lastBlock error')
        return lsb.data.height as number
    }

    /**
     * 绑定身份
     * @param hostname
     * @param port
     * @param secrets
     * @param systemKey
     * @param gensisBlockSignature
     */
    async setDelegate(
        hostname: string,
        port: number,
        secrets: {
            key: string
            secondKey?: string
        }[],
        systemKey: string,
        gensisBlockSignature: string
    ) {
        if (secrets.length === 1) {
            const secret = secrets[0]
            const args: {
                systemKey: string
                cryptoSecret: string
                secondSecret?: string
            } = { systemKey, cryptoSecret: secret.key }
            if (secret.secondKey) args['secondSecret'] = secret.secondKey
            const result = await this.request(hostname, port, args, CHAIN_API_PATH.BINDING_ACCOUNT, gensisBlockSignature)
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
                promiseArr.push(this.request(hostname, port, args, CHAIN_API_PATH.SET_SYSTEM_DELEGATE_MULTI, gensisBlockSignature))
            }
            return await Promise.all(promiseArr)
        }
    }
}
