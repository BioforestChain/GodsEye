import { Injectable } from '@bfchain/util'
import { configHelper } from '../../helpers/config/configHelper'
import { createConnection } from 'mongoose'
import { CustomError } from '../../helpers/moduleError/customError'
import { RESPONSE_CODE } from '../../common'

@Injectable()
export class ChainMongoClient {
    constructor() {}

    /**
     * 连接到链数据库
     * @param databaseName
     */
    async connectChainDB(databaseName: string, localDB: boolean) {
        const mongoDbUrl = `${localDB ? configHelper.localChainMongoDbRootPath : configHelper.mongoDbRootPath}/${databaseName}`
        try {
            return await createConnection(mongoDbUrl, {
                poolSize: 50,
                socketTimeoutMS: configHelper.baseConfig.mongoDb.timeout,
                connectTimeoutMS: configHelper.baseConfig.mongoDb.timeout,
                useNewUrlParser: true,
                authSource: 'admin',
                // autoReconnect: true,
                // reconnectTries: Number.MAX_SAFE_INTEGER,
                useUnifiedTopology: true,
            })
        } catch (e) {
            throw new CustomError(RESPONSE_CODE.CONNECT_DB_FAIL, e)
        }
    }
}
