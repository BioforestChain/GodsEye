import { Injectable } from '@bfchain/util'
import { Database } from './mongo/database'
import { MongoClient } from './mongo/MongoClient'
import { BFChainGodEyesMongoModel } from '../typings/model'

@Injectable()
export class NodeIdentityDB extends Database<BFChainGodEyesMongoModel.NodeIdentityMongoModel> {
    constructor(private _mongoClient: MongoClient) {
        super(_mongoClient.mongoDb.modNodeIdentity, 'NodeIdentityDB')
    }
}
