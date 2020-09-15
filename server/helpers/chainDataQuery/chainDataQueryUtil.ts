import { Injectable } from '@bfchain/util'
import { Connection } from 'mongoose'
import { coreHelper, licenseHelper } from '../../helpers/coreFactory'
import { GensisBlockInfoDB } from '../../db/gensisBlockInfoDB'

@Injectable()
export class ChainDataQueryUtil {
    constructor(private __gensisBlockInfoDB: GensisBlockInfoDB) {}

    async queryAssetsByHeight(connect: Connection, dbName: string, address: string, height: number, lastHeightData?: any) {
        const result = await connect
            .collection('mem_accountsassets')
            .find({ address })
            .toArray()
        return result
    }

    async calcAwardDetail(connect: Connection, dbName: string, address: string, height: number) {
        const block = await connect
            .collection('blocks')
            .findOne({ height }, { projection: { _id: 0, totalFee: 1, reward: 1, generatorPublicKey: 1, height: 1 } })
        // console.log('block:', block, 'height:', height)
        const totalReward = BigInt(block.totalFee) + BigInt(block.reward)
        // console.log('totalReward', totalReward)
        console.log('dbName:', dbName)
        const genesisInfo = (await this.__gensisBlockInfoDB.model.findOne({ 'gensisBlock.magic': dbName }, { _id: 0, gensisBlock: 1 })) as any
        if (!genesisInfo) throw 'genesisInfo not exist'
        const bfchainCore = coreHelper.getBfchainCore(genesisInfo.gensisBlock)
        const generator = bfchainCore.accountBaseHelper.getAddressFromPublicKey(block.generatorPublicKey)
        console.log('-----', bfchainCore.transactionHelper.VOTE)
        // await connect
        //     .collection('trs').aggregate
        return block
    }
}
