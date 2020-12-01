import { Injectable } from '@bfchain/util'
import { Database } from './mongo/database'
import { MongoClient } from './mongo/MongoClient'
import { BFChainGodEyesMongoModel } from '../typings/model'
import { cryptoUtil } from '../helpers/utils/cryptoUtil'

@Injectable()
export class AuthorizeRecordDB extends Database<BFChainGodEyesMongoModel.AuthorizeRecordMongoModel> {
    constructor(private _mongoClient: MongoClient) {
        super(_mongoClient.mongoDb.modAuthorizeRecord, 'AuthorizeRecordDB')
    }
}
