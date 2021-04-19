import { Injectable } from '@bfchain/util'
import { Database } from './mongo/database'
import { MongoClient } from './mongo/MongoClient'
import { BFChainGodEyesMongoModel } from '../typings/model'

@Injectable('GensisBlockInfoDB')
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
        const gensisBlockInfo = await this.getOneData({ 'gensisBlock.signature': signature }, {}, { _id: 0, 'gensisBlock.signature': 1 })
        return !!gensisBlockInfo
    }

    async getGensisBlockBySignature(signature: string) {
        const genesisInfo = await this.model.findOne({ 'gensisBlock.signature': signature }, { _id: 0, gensisBlock: 1 }).lean()
        if (!genesisInfo) throw new Error(`genesisInfo not exist ${signature}`)
        return genesisInfo.gensisBlock
    }

    async getChainTagBySignature(signature: string) {
        const gensisBlock = await this.getGensisBlockBySignature(signature)
        const { bnid, chainName, magic } = (gensisBlock.asset as any).genesisAsset
        return `${bnid}_${chainName}_${magic}`
    }
}
