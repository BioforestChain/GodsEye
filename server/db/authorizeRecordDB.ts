import { Injectable } from '@bfchain/util'
import { Database } from './mongo/database'
import { MongoClient } from './mongo/MongoClient'

@Injectable()
export class AuthorizeRecordDB extends Database<BFChainGodEyesMongoModel.AuthorizeRecordMongoModel> {
    constructor(private _mongoClient: MongoClient) {
        super(_mongoClient.mongoDb.modAuthorizeRecord, 'AuthorizeRecordDB')
    }
}
