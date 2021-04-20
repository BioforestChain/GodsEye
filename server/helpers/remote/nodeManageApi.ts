import { Injectable } from '@bfchain/util'
import { logger } from '../../logger'
import { WsManager } from './wsManager'
import { CHAIN_API_PATH, RESPONSE_CODE, SYSTEMVERIFYTYPE, BCF_ERROR_CODE } from '../../common'
import { CustomError } from '../moduleError/customError'
import { EventEmitterPro } from '@bfchain/util'
import { BFChainGodEyes } from '../../typings/types'

@Injectable('NodeManageApi')
export class NodeManageApi extends EventEmitterPro<BFChainGodEyes.nodeConnectedEvent> {
    constructor(private __wsManager: WsManager) {
        super()
    }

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
            if (!result.success) logger.debug(`request node ${api}`, result) //不成功才打日志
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
        this.emit('nodeRequest', hostname, gensisBlockSignature)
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
        if (!nodeSystemInfo.success && nodeSystemInfo.data && nodeSystemInfo.data.code === BCF_ERROR_CODE.SYSTEMKEY_INCORRECT) {
            throw new CustomError(RESPONSE_CODE.NODE_PASSWORD_WRONG, `${hostname}:${port} systemkey incorrect`)
        } else if (!nodeSystemInfo.data.nodeInfo || nodeSystemInfo.data.nodeInfo.gensisBlockSignature !== gensisBlockSignature) {
            logger.debug(nodeSystemInfo.data.nodeInfo)
            throw new CustomError(RESPONSE_CODE.CHAIN_NOT_MATCH, `${hostname}:${port} gensisBlockSignature incorrect. local: ${gensisBlockSignature} `)
        }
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
     * 获取节点硬件使用率的百分比
     * @param hostname
     * @param port
     * @param password
     * @param gensisBlockSignature
     */
    async getSystemUsage(hostname: string, port: number, password: string, gensisBlockSignature: string) {
        const nodeStatus = await this.request(
            hostname,
            port,
            { verifyType: SYSTEMVERIFYTYPE.SYSTEM_OWNER, verifyKey: password },
            CHAIN_API_PATH.GET_SYSTEM_STATUS,
            gensisBlockSignature
        )
        if (!nodeStatus.success) throw new Error('get node systemStatus error')
        const { memStatus, diskSpace, cpuUsage } = nodeStatus.data.systemStatus
        const result: { memUsage: number; diskUsage: number; cpuUsage: number } = { memUsage: 0, diskUsage: 0, cpuUsage: 0 }
        if (memStatus) {
            result.memUsage = Math.floor((1 - memStatus.freeMem / memStatus.totalmem) * 100)
        }
        if (diskSpace) {
            result.diskUsage = Math.floor((1 - diskSpace.free / diskSpace.size) * 100)
        }
        if (cpuUsage) {
            result.cpuUsage = Math.floor(cpuUsage * 100)
        }
        return { result, originData: nodeStatus.data }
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
