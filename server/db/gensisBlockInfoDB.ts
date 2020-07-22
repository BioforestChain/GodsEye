import { Injectable } from '@bfchain/util'
import { Database } from './database'
import { myMongoDb } from '../myMongoDb'

@Injectable()
export class GensisBlockInfoDB extends Database<BFChainGodEyesMongoModel.GensisBlockAndLicenseMongoModel> {
    constructor() {
        super(myMongoDb.mainDb.modGensisBlockInfo, 'GensisBlockInfoDB')
    }

    async getChainList(query: any, sort: any, offset: number, limit: number) {
        return await this.model.aggregate([
            { $match: query },
            { $sort: sort },
            { $project: { magic: '$gensisBlock.magic', bnid: '$gensisBlock.remark.bnid', createdAt: 1, _id: 0 } },
            { $limit: limit },
            { $skip: offset },
        ])
    }
}
