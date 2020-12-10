import { Injectable } from '@bfchain/util'
import { Database } from './mongo/database'
import { MongoClient } from './mongo/MongoClient'
import { BFChainGodEyesMongoModel } from '../typings/model'
import { BFChainGodEyes } from '../typings/types'

@Injectable()
export class NodeProfitDB extends Database<BFChainGodEyesMongoModel.NodeProfitMongoModel> {
    constructor(private _mongoClient: MongoClient) {
        super(_mongoClient.mongoDb.modNodeProfit, 'NodeProfitDB')
    }
    async insertNode(info: BFChainGodEyes.NodeProfitInfo) {
        await this.model.insertMany([info])
    }
}