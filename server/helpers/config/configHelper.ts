import * as fs from 'fs'
import { cacheGetter } from '@bfchain/util'
import { MAIN_DB_NAME, CONFIG_PATH, CHAIN_DATA_PATH } from '../../common'

class ConfigHelper {
    /**基础配置路径 */
    baseConfigPath = CONFIG_PATH.baseConfigPath
    /**身份与ip配置路径 */
    // ip_secret_ConfigPath = CONFIG_PATH.ip_secret_ConfigPath
    // /**身份私钥配置路径 */
    // secretsPath = CONFIG_PATH.secretsPath
    // /**ip配置路径 */
    // ipsPath = CONFIG_PATH.ip_secret_ConfigPath
    // /**api配置路径 */
    // apiPath = CONFIG_PATH.apiPath
    // /**节点广播配置路径 */
    // broadcastPath = CONFIG_PATH.broadcastPath

    constructor() {}

    @cacheGetter
    get baseConfig() {
        if (!fs.existsSync(this.baseConfigPath)) {
            throw new Error(`${this.baseConfigPath} is not exist`)
        }
        const baseConfig: BFChainGodEyes.BaseConfig = JSON.parse(fs.readFileSync(this.baseConfigPath).toString())
        return baseConfig
    }

    @cacheGetter
    get mail() {
        return this.baseConfig.mail
    }

    @cacheGetter
    get mongoDbRootPath() {
        const appConfig = this.baseConfig
        const mongo = appConfig.mongoDb
        return `mongodb://${mongo.user.user}:${mongo.user.pwd}@127.0.0.1:${appConfig.ports.mongo}`
    }

    @cacheGetter
    get mongoDbPath() {
        return `${this.mongoDbRootPath}/${this.mongoDatabaseName}`
    }

    @cacheGetter
    get mongoDatabaseName() {
        return MAIN_DB_NAME
    }

    @cacheGetter
    get chainDataPath() {
        return CHAIN_DATA_PATH
    }

    // initIpAndSecret() {
    //     const secretsPath = this.secretsPath
    //     const ipsPath = this.ipsPath
    //     if (!fs.existsSync(ipsPath)) {
    //         throw new Error(`Ips not exist ${ipsPath}`)
    //     }
    //     if (!fs.existsSync(secretsPath)) {
    //         throw new Error(`Delegates not exist ${secretsPath}`)
    //     }
    //     const baseConfig: BFChainGodEyes.BaseConfig = this.baseConfig
    //     if (baseConfig.allowMultiDelegate === false) {
    //         const ips: string[] = JSON.parse(fs.readFileSync(ipsPath).toString())
    //         const delegatesSecret: string[] = JSON.parse(fs.readFileSync(secretsPath).toString())

    //         if (ips.length !== delegatesSecret.length) {
    //             throw new Error('ip 的数量和身份密钥的数量不相等')
    //         }

    //         const ipAndSecrets: BFChainGodEyes.DelegateIpConfig = {}
    //         for (let i = 0; i < ips.length; i++) {
    //             const ip = ips[i]
    //             ipAndSecrets[ip] = [delegatesSecret[i]]
    //         }
    //         const ip_secret_ConfigPath = this.ip_secret_ConfigPath
    //         if (!fs.existsSync(ip_secret_ConfigPath)) {
    //             throw new Error(`Mining machine config not exist, ${ip_secret_ConfigPath}`)
    //         }

    //         let delegateConf: BFChainGodEyes.DelegateIpConfig = JSON.parse(fs.readFileSync(this.ip_secret_ConfigPath).toString())

    //         delegateConf = ipAndSecrets
    //         fs.writeFileSync(ip_secret_ConfigPath, JSON.stringify(delegateConf, null, 4))
    //     }
    // }

    // get delegateConf() {
    //     this.initIpAndSecret()
    //     if (!fs.existsSync(this.ip_secret_ConfigPath)) {
    //         throw new Error(`You don't have delegate config, ${this.ip_secret_ConfigPath}`)
    //     }
    //     const str = fs.readFileSync(this.ip_secret_ConfigPath).toString()
    //     const delegateConf: BFChainGodEyes.DelegateIpConfig = JSON.parse(str)
    //     return delegateConf
    // }

    // get broadcastConfig() {
    //     if (!fs.existsSync(this.broadcastPath)) {
    //         throw new Error(`You don't have broadcast config, ${this.broadcastPath}`)
    //     }
    //     const broadcastConfig: BFChainGodEyes.BroadcastInfo = JSON.parse(fs.readFileSync(this.broadcastPath).toString())
    //     return broadcastConfig
    // }

    // rewriteBroadcastList(results: string) {
    //     fs.writeFileSync(this.broadcastPath, results)
    // }
}

export const configHelper = new ConfigHelper()
