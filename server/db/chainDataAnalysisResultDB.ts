import { Injectable } from '@bfchain/util'
import { Database } from './mongo/database'
import { MongoClient } from './mongo/MongoClient'

@Injectable()
export class ChainDataAnalysisResultDB extends Database<BFChainGodEyesMongoModel.ChainDataAnalysisResultModel> {
    constructor(private _mongoClient: MongoClient) {
        super(_mongoClient.mongoDb.modChainDataAnalysisResult, 'ChainDataAnalysisResultDB')
    }
}
