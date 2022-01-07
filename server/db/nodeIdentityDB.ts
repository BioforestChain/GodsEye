import { Injectable } from '@bfchain/util'
import { Database } from './mongo/database'
import { MongoClient } from './mongo/MongoClient'

@Injectable()
export class NodeIdentityDB extends Database<BFChainGodEyesMongoModel.NodeIdentityMongoModel> {
    constructor(private _mongoClient: MongoClient) {
        super(_mongoClient.mongoDb.modNodeIdentity, 'NodeIdentityDB')
    }
}
