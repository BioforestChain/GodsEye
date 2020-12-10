import { Injectable } from '@bfchain/util'
import { Database } from './mongo/database'
import { MongoClient } from './mongo/MongoClient'
import { BFChainGodEyesMongoModel } from '../typings/model'
import { BFChainGodEyes } from '../typings/types'

@Injectable()
export class NodeTotalProfitDB extends Database<BFChainGodEyesMongoModel.NodeTotalProfitMongoModel> {
    constructor(private _mongoClient: MongoClient) {
        super(_mongoClient.mongoDb.modNodeTotalProfit, 'NodeTotalProfitDB')
    }
    async insertNode(info: BFChainGodEyes.NodeTotalProfitInfo) {
        await this.model.insertMany([info])
    }
}
