import { Injectable } from '@bfchain/util'
import { Database } from './mongo/database'
import { MongoClient } from './mongo/MongoClient'
import { BFChainGodEyesMongoModel } from '../typings/model'

@Injectable()
export class ChainDataAnalysisResultDB extends Database<BFChainGodEyesMongoModel.ChainDataAnalysisResultModel> {
    constructor(private _mongoClient: MongoClient) {
        super(_mongoClient.mongoDb.modChainDataAnalysisResult, 'ChainDataAnalysisResultDB')
    }

    async findByQueryStringAndLimitAndOffset(queryString: string, limit: number, offset: number) {
        return await this.model
            .find({ queryString }, { _id: 0, result: 1 })
            .sort({ index: 1 })
            .limit(limit)
            .skip(offset)
            .lean()
    }

    async getCountByQueryString(queryString: string) {
        const lastInfo = await this.model
            .findOne({ queryString }, { _id: 0, index: 1 })
            .sort({ index: -1 })
            .lean()

            //index从0开始,所以要+1
        return lastInfo ? lastInfo.index + 1 : 0
    }

    async findAllByQueryString(queryString: string) {
        const returnDatas = []
        const results = await this.model
            .find({ queryString }, { _id: 0, result: 1 })
            .sort({ index: 1 })
            .lean()
        for (let result of results) {
            returnDatas.push(result.result)
        }
        return returnDatas
    }
}
