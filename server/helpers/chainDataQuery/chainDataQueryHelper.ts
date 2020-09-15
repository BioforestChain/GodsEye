import { Injectable } from '@bfchain/util'
import { ChainMongoClient } from '../../db/mongo/chainMongoClient'
import { ChainDataQueryUtil } from './chainDataQueryUtil'
import { GensisBlockInfoDB } from '../../db/gensisBlockInfoDB'

@Injectable()
export class ChainDataQueryHelper {
    constructor(
        private __chainMongoClient: ChainMongoClient,
        private __chainDataQueryUtil: ChainDataQueryUtil,
        private __gensisBlockInfoDB: GensisBlockInfoDB
    ) {}
    //这玩意可以做个缓存,在导入新数据的时候清空缓存就行了 oh,yeah~
    //查询条件太多了,缓存命中率可能很低,计划中止

    //最终权益
    async analyzeAssets(dbName: string, address: string, startHeight: number, endHeight: number) {
        // const connect = await this.__chainMongoClient.connectChainDB(dbName)
        // const results = []
        // let lastHeightData: any
        // for (let i = startHeight; i <= endHeight; i++) {
        //     const currentData = await this.__chainDataQueryUtil.queryAssetsByHeight(connect, dbName, address, i, lastHeightData)
        //     lastHeightData = currentData
        //     results.push(currentData)
        // }
        // await connect.close()
        // console.log('results:', results)
        const results = []
        for (let i = startHeight; i <= endHeight; i++) {
            results.push({
                address: 'b6voys2xWztv2qwjLRUvGpscogEZrdoBx',
                height: i,
                assets: { BFT: '54534168486354', NBB: '1256423168474' },
                voteAward: '51456453131',
                forgeAward: '2145524154',
                isDelegate: false,
                accountStatus: 1,
            })
        }
        return results
    }

    //奖励明细
    async analyzeAwardDetail(dbName: string, address: string, startHeight: number, endHeight: number) {
        // const connect = await this.__chainMongoClient.connectChainDB(dbName)
        // const results = []
        // for (let i = startHeight; i <= endHeight; i++) {
        //     const result = await this.__chainDataQueryUtil.calcAwardDetail(connect, dbName, address, i)
        //     results.push(result)
        // }
        // return results
        const results = []
        for (let i = startHeight; i <= endHeight; i++) {
            results.push({
                address: 'b6voys2xWztv2qwjLRUvGpscogEZrdoBx',
                height: i,
                voteAward: '51456453131',
                forgeAward: '2145524154',
            })
        }
        return results
    }

    //掉块信息
    async analyzeDropBlock(dbName: string, startHeight: number, endHeight: number) {
        const results = []
        for (let i = startHeight; i <= endHeight; i++) {
            results.push({
                address: 'b6voys2xWztv2qwjLRUvGpscogEZrdoBx',
                height: i,
                dropCount: 1,
            })
        }
        return results
    }

    //事件相关
    async analyzeQueryTransaction(
        dbName: string,
        startHeight: number,
        endHeight: number,
        signature?: string,
        senderId?: string,
        recipientId?: string,
        type?: string
    ) {
        const results = []
        for (let i = startHeight; i <= endHeight; i++) {
            results.push({
                height: i,
                type: 'AST-01',
                senderId: 'b6voys2xWztv2qwjLRUvGpscogEZrdoBx',
                recipientId: 'b6voys2xWztv2qwjLRUvGpscogEZrdoBx',
                changeAssets: { BFT: '5164533', NBB: '545468' },
                senderBalance: '155454654',
                recipientBalance: '56456465',
            })
        }
        return results
    }

    //查询奖励
    async analyzeAward(dbName: string, startRound: number, endRound: number) {
        const results = []
        for (let i = startRound; i <= endRound; i++) {
            results.push({
                address: 'b6voys2xWztv2qwjLRUvGpscogEZrdoBx',
                addressType: 1,
                voteAward: '51456453131',
                forgeAward: '2145524154',
                assets: { BFT: '54534168486354', NBB: '1256423168474' },
            })
        }
        return results
    }
}
