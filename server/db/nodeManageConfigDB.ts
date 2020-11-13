import { Injectable } from '@bfchain/util'
import { Database } from './mongo/database'
import { MongoClient } from './mongo/MongoClient'
import { BFChainGodEyesMongoModel } from '../typings/model'

@Injectable()
export class NodeManageConfigDB extends Database<BFChainGodEyesMongoModel.NodeManageConfigMongoModel> {
    constructor(private _mongoClient: MongoClient) {
        super(_mongoClient.mongoDb.modNodeManageConfig, 'NodeManageConfigDB')
    }
}
