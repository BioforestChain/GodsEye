import * as fs from 'fs'
import { BFChainGodEyes } from '../../typings/types'
// import { cacheGetter } from '@bfchain/util'
import { MAIN_DB_NAME, CONFIG_PATH, CHAIN_DATA_PATH, VERSION, APK_PATH } from '../../common'

class ConfigHelper {
    private static _configHelper: ConfigHelper

    static getInstance() {
        if (ConfigHelper._configHelper) return ConfigHelper._configHelper
        return (ConfigHelper._configHelper = new ConfigHelper())
    }
    /**基础配置路径 */
    baseConfigPath = CONFIG_PATH.baseConfigPath
    private _baseConfig: BFChainGodEyes.BaseConfig | undefined

    get baseConfig() {
        if (this._baseConfig) return this._baseConfig
        if (!fs.existsSync(this.baseConfigPath)) {
            throw new Error(`${this.baseConfigPath} is not exist`)
        }
        this._baseConfig = JSON.parse(fs.readFileSync(this.baseConfigPath).toString()) as BFChainGodEyes.BaseConfig
        return this._baseConfig
    }

    /**
     * 修改配置
     * @param baseConfig
     * @param writeToFile 是否同时修改配置文件
     */
    setBaseConfig(baseConfig: BFChainGodEyes.BaseConfig, writeToFile: boolean = true) {
        this._baseConfig = baseConfig
        if (writeToFile) fs.writeFileSync(this.baseConfigPath, JSON.stringify(baseConfig, null, 4))
    }

    get mail() {
        return this.baseConfig.mail
    }

    get mongoDbRootPath() {
        const appConfig = this.baseConfig
        const mongo = appConfig.mongoDb
        return `mongodb://${mongo.user.user}:${mongo.user.pwd}@127.0.0.1:${appConfig.ports.mongo}`
    }

    get localChainMongoDbRootPath() {
        const appConfig = this.baseConfig
        const mongo = appConfig.dataAnalysisMongoDB
        return `mongodb://${mongo.user}:${mongo.pwd}@127.0.0.1:${mongo.port}`
    }

    get mongoDbPath() {
        return `${this.mongoDbRootPath}/${this.mongoDatabaseName}`
    }

    get mongoDatabaseName() {
        return MAIN_DB_NAME
    }

    get chainDataPath() {
        return CHAIN_DATA_PATH
    }

    get apkPath() {
        return APK_PATH
    }

    get version() {
        return VERSION
    }
}

export const configHelper = ConfigHelper.getInstance()
