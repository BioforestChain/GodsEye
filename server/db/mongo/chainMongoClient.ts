import { Injectable } from '@bfchain/util'
import { configHelper } from '../../helpers/config/configHelper'
import { createConnection } from 'mongoose'

@Injectable()
export class ChainMongoClient {
    constructor() {}

    /**
     * 连接到链数据库
     * @param databaseName
     */
    async connectChainDB(databaseName: string) {
        const mongoDbUrl = `${configHelper.mongoDbRootPath}/${databaseName}`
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
    }
}
