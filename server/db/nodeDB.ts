import { Injectable } from '@bfchain/util'
import { Database } from './mongo/database'
import { MongoClient } from './mongo/MongoClient'
import { BFChainGodEyesMongoModel } from '../typings/model'
import { BFChainGodEyes } from '../typings/types'

@Injectable()
export class NodeDB extends Database<BFChainGodEyesMongoModel.NodeInfoMongoModel> {
    constructor(private _mongoClient: MongoClient) {
        super(_mongoClient.mongoDb.modNode, 'NodeDB')
    }

    async insertNode(info: BFChainGodEyes.NodeInfo) {
        await this.model.insertMany([info])
    }
}
