import { Injectable } from '@bfchain/util'
import { configHelper } from '../../helpers/config/configHelper'
import { logger } from '../../logger'
import { connect, connection, createConnection } from 'mongoose'
import { initDataBase } from './mongoSchema'
import { MongoModel } from '../../typings/model'

// @Injectable({ singleton: true })
@Injectable('mongoClient')
export class MongoClient {
    private _isConnect = false
    get mongoDb() {
        // if (!this._isConnect) {
        //     this.connect()
        //     this._isConnect = true
        // }
        return this._mongoDb
    }
    private _mongoDb!: MongoModel
    constructor() {
        // this._mongoDb = connection as any
        // this._mongoDb.on('error', err => {
        //     logger.error(err)
        //     throw err
        // })
    }

    async connect() {
        const mongoDbUrl = configHelper.mongoDbPath
        await connect(mongoDbUrl, {
            poolSize: 50,
            socketTimeoutMS: configHelper.baseConfig.mongoDb.timeout,
            connectTimeoutMS: configHelper.baseConfig.mongoDb.timeout,
            useNewUrlParser: true,
            authSource: 'admin',
            // autoReconnect: true,
            // reconnectTries: Number.MAX_SAFE_INTEGER,
            useUnifiedTopology: true,
        })
        connection.on('error', err => {
            logger.error(err)
            throw err
        })
        this._mongoDb = connection as any
        initDataBase(this._mongoDb)
        this._isConnect = true
    }
}
