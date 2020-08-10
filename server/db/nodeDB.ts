import { Injectable } from '@bfchain/util'
import { Database } from './database'
import { MongoClient } from './mongo/MongoClient'

@Injectable()
export class NodeDB extends Database<BFChainGodEyesMongoModel.NodeInfoMongoModel> {
    constructor(private _mongoClient: MongoClient) {
        super(_mongoClient.mongoDb.modNode, 'NodeDB')
    }

    async insertNode(info: BFChainGodEyes.NodeInfo) {
        if (!info.name) delete info.name
        await this.model.insertMany([info])
    }
}
