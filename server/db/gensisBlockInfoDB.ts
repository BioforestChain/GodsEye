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
                    bnid: '$gensisBlock.asset.genesisAsset.bnid',
                    assetType: '$gensisBlock.asset.genesisAsset.assetType',
                    chainName: '$gensisBlock.asset.genesisAsset.chainName',
                    gensisBlockSignature: '$gensisBlock.signature',
                    createdAt: 1,
                    _id: 0,
                },
            },
            { $limit: limit },
            { $skip: offset },
        ])
    }

    async isChainExist(signature: string) {
        // const [chainName, magic] = chainTag.split('-')
        const gensisBlockInfo = await this.getOneData({ 'gensisBlock.signature': signature }, {}, { _id: 0, 'gensisBlock.signature': 1 })
        return !!gensisBlockInfo
    }

    async getGensisBlockBySignature(signature: string) {
        const genesisInfo = await this.model.findOne({ 'gensisBlock.signature': signature }, { _id: 0, gensisBlock: 1 })
        if (!genesisInfo) throw new Error('genesisInfo not exist')
        return genesisInfo.gensisBlock
    }
}
