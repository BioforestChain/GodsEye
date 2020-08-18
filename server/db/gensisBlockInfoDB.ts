import { Injectable } from '@bfchain/util'
import { Database } from './mongo/database'
import { MongoClient } from './mongo/MongoClient'

@Injectable()
export class GensisBlockInfoDB extends Database<BFChainGodEyesMongoModel.GensisBlockAndLicenseMongoModel> {
    constructor(private _mongoClient: MongoClient) {
        super(_mongoClient.mongoDb.modGensisBlockInfo, 'GensisBlockInfoDB')
    }

    async getChainList(query: any, sort: any, offset: number, limit: number) {
        return await this.model.aggregate([
            { $match: query },
            { $sort: sort },
            {
                $project: {
                    magic: '$gensisBlock.magic',
                    bnid: '$gensisBlock.remark.bnid',
                    assetType: '$gensisBlock.remark.assetType',
                    chainName: '$gensisBlock.remark.chainName',
                    createdAt: 1,
                    _id: 0,
                },
            },
            { $limit: limit },
            { $skip: offset },
        ])
    }
}
