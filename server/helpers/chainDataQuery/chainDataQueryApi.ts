import { Injectable, PromiseOut } from '@bfchain/util'
import { ChainMongoClient } from '../../db/mongo/chainMongoClient'
import { CustomError } from '../moduleError/customError'
import { ChainDataQueryUtil } from './chainDataQueryUtil'
import { ANALYZE_CHAIN_DATA_FUNCTION_NAME, CHAIN_DATA_ANALYSIS_DATA_VALID_TIME, RESPONSE_CODE } from '../../common'
import { GensisBlockInfoDB } from '../../db/gensisBlockInfoDB'
import { ChainDataAnalysisResultDB } from '../../db/chainDataAnalysisResultDB'
import { coreHelper } from '../coreFactory'
import {
    ACCOUNT_STATUS,
    AnalyzeChainDataPagingReturnData,
    AnalyzeAssetsReturnData,
    AnalyzeAwardDetailReturnData,
    AnalyzeDropBlockReturnData,
    AnalyzeQueryTransactionReturnData,
    AnalyzeAwardReturnData,
} from './types'
import { logger } from '../../logger'

@Injectable()
export class ChainDataQueryApi {
    constructor(
        private __chainMongoClient: ChainMongoClient,
        private __chainDataQueryUtil: ChainDataQueryUtil,
        private __gensisBlockInfoDB: GensisBlockInfoDB,
        private __chainDataAnalysisResultDB: ChainDataAnalysisResultDB
    ) {}

    private _promiseOutMap: Map<string, PromiseOut<AnalyzeChainDataPagingReturnData> | undefined> = new Map()

    /**
     * 分页查询
     * @param args
     * @param funcName
     * @param offset
     * @param limit
     */
    async analyzeChainData(args: any[], funcName: ANALYZE_CHAIN_DATA_FUNCTION_NAME, offset: number, limit: number): Promise<AnalyzeChainDataPagingReturnData> {
        offset = Number.isInteger(offset) ? offset : 0
        limit = Number.isInteger(limit) ? limit : 10
        const queryString = [...args, funcName].join('_')
        const dbData = await this.__chainDataAnalysisResultDB.model.findOne({ queryString }, { _id: 1, count: 1, results: { $slice: [offset, limit] } })
        const expires = new Date(Date.now() + CHAIN_DATA_ANALYSIS_DATA_VALID_TIME)
        if (dbData) {
            logger.debug(`get chainDataAnalysisResult from db :${queryString}`)
            // await this.__chainDataAnalysisResultDB.model.updateOne({ queryString }, { $set: { expires } })
            return { results: dbData.results, count: dbData.count, id: dbData._id }
        } else {
            if (this._promiseOutMap.get(queryString)) {
                logger.debug(`wait promiseOut :${queryString}`)
                const data = await this._promiseOutMap.get(queryString)!.promise
                return data
            }
            const analyzePromiseOut = new PromiseOut<AnalyzeChainDataPagingReturnData>()
            this._promiseOutMap.set(queryString, analyzePromiseOut)
            const func = this[funcName].bind(this) as Function
            const results = await func(...args)
            const chainDataAnalysisResult = new this.__chainDataAnalysisResultDB.model({ queryString, results, count: results.length, expires })
            const newInfo = await chainDataAnalysisResult.save()
            const returnData = { results: results.slice(offset, limit + offset), count: results.length, id: newInfo._id }
            analyzePromiseOut.resolve(returnData)
            this._promiseOutMap.set(queryString, undefined)
            return returnData
        }
    }

    //最终权益
    async analyzeAssets(dbName: string, address: string, startHeight: number, endHeight: number): Promise<AnalyzeAssetsReturnData[]> {
        const genesisInfo = (await this.__gensisBlockInfoDB.model.findOne({ 'gensisBlock.magic': dbName }, { _id: 0, gensisBlock: 1 })) as any
        if (!genesisInfo) throw 'genesisInfo not exist'
        const bfchainCore = coreHelper.getBfchainCore(genesisInfo.gensisBlock)
        if (!bfchainCore.accountBaseHelper.isAddress(address)) throw new CustomError(RESPONSE_CODE.COMMON_REQUEST_ARGS_UNQUALIFIED, 'address invalid')
        const connect = await this.__chainMongoClient.connectChainDB(dbName)
        let lastBlock = await connect.collection('blocks').findOne({}, { projection: { _id: 0, height: 1 }, sort: { height: -1 } })
        endHeight = endHeight > lastBlock.height ? lastBlock.height : endHeight
        const results = []
        const delegateTrs = await connect.collection('trs').findOne(
            { 'transaction.senderId': address, 'transaction.type': bfchainCore.transactionHelper.DELEGATE, height: { $lte: endHeight } },
            {
                projection: {
                    _id: 0,
                    height: 1,
                },
            }
        )
        const frozenTrs = await connect.collection('trs').findOne(
            {
                'transaction.senderId': address,
                height: { $lte: endHeight },
                $or: [
                    { 'transaction.type': bfchainCore.transactionHelper.EMIGRATE_ASSET },
                    { 'transaction.type': bfchainCore.transactionHelper.ISSUE_ASSET },
                    { 'transaction.type': bfchainCore.transactionHelper.REGISTER_CHAIN },
                ],
            },
            {
                projection: {
                    _id: 0,
                    'transaction.type': 1,
                    height: 1,
                },
            }
        )
        const { blockCache, voteCache } = await this.__chainDataQueryUtil._generateBlockCacheAndVoteCache(connect, bfchainCore, 1, endHeight)
        let lastHeightData: AnalyzeAssetsReturnData | undefined
        // const promiseArr = []
        // const func = async (height: number) => {}
        for (let height = startHeight; height <= endHeight; height++) {
            const currentData = await this.__chainDataQueryUtil.queryAssetsByHeight(
                connect,
                bfchainCore,
                address,
                height,
                blockCache,
                voteCache,
                lastHeightData
            )
            lastHeightData = currentData
            if (delegateTrs && height >= delegateTrs.height) currentData.isDelegate = true
            if (frozenTrs && height >= frozenTrs.height) {
                switch (frozenTrs.transaction.type) {
                    case bfchainCore.transactionHelper.EMIGRATE_ASSET: {
                        currentData.accountStatus = ACCOUNT_STATUS.FROZEN_IN_AND_OUT
                        break
                    }
                    case bfchainCore.transactionHelper.ISSUE_ASSET: {
                        currentData.accountStatus = ACCOUNT_STATUS.FROZEN_OUT
                        break
                    }
                    case bfchainCore.transactionHelper.REGISTER_CHAIN: {
                        currentData.accountStatus = ACCOUNT_STATUS.FROZEN_OUT
                        break
                    }
                }
            }
            results.push(currentData)
            // promiseArr.push(func(i))
        }
        // await Promise.all(promiseArr)
        await connect.close()
        return results
    }

    //奖励明细
    async analyzeAwardDetail(dbName: string, address: string, startHeight: number, endHeight: number): Promise<AnalyzeAwardDetailReturnData[]> {
        const genesisInfo = (await this.__gensisBlockInfoDB.model.findOne({ 'gensisBlock.magic': dbName }, { _id: 0, gensisBlock: 1 })) as any
        if (!genesisInfo) throw 'genesisInfo not exist'
        const bfchainCore = coreHelper.getBfchainCore(genesisInfo.gensisBlock)
        if (!bfchainCore.accountBaseHelper.isAddress(address)) throw new CustomError(RESPONSE_CODE.COMMON_REQUEST_ARGS_UNQUALIFIED, 'address invalid')
        const connect = await this.__chainMongoClient.connectChainDB(dbName)
        let lastBlock = await connect.collection('blocks').findOne({}, { projection: { _id: 0, height: 1 }, sort: { height: -1 } })
        endHeight = endHeight > lastBlock.height ? lastBlock.height : endHeight
        const promiseArr = []
        for (let i = startHeight; i <= endHeight; i++) {
            promiseArr.push(this.__chainDataQueryUtil.calcAwardDetail(connect, bfchainCore, address, i))
        }
        const results = await Promise.all(promiseArr)
        await connect.close()
        return results
    }

    //掉块信息
    async analyzeDropBlock(dbName: string, startHeight: number, endHeight: number): Promise<AnalyzeDropBlockReturnData[]> {
        if (startHeight <= 1) throw 'startHeight need gt 1'
        const genesisInfo = (await this.__gensisBlockInfoDB.model.findOne({ 'gensisBlock.magic': dbName }, { _id: 0, gensisBlock: 1 })) as any
        if (!genesisInfo) throw 'genesisInfo not exist'
        const bfchainCore = coreHelper.getBfchainCore(genesisInfo.gensisBlock)
        const connect = await this.__chainMongoClient.connectChainDB(dbName)
        let lastBlock = await connect.collection('blocks').findOne({}, { projection: { _id: 0, height: 1 }, sort: { height: -1 } })
        endHeight = endHeight > lastBlock.height ? lastBlock.height : endHeight
        const blocks = await connect
            .collection('blocks')
            .find({ height: { $gte: startHeight - 1, $lte: endHeight } }, { projection: { _id: 0, timestamp: 1, height: 1 } })
            .toArray()
        let blockCache: any = {}
        for (let block of blocks) {
            blockCache[block.height] = block
        }
        const promiseArr = []
        for (let i = startHeight; i <= endHeight; i++) {
            promiseArr.push(this.__chainDataQueryUtil.calcDropBlock(connect, bfchainCore, i, blockCache))
        }
        const results = await (await Promise.all(promiseArr)).filter(x => {
            x.dropCount > 0
        })
        await connect.close()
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
    ): Promise<AnalyzeQueryTransactionReturnData[]> {
        const connect = await this.__chainMongoClient.connectChainDB(dbName)
        const genesisInfo = (await this.__gensisBlockInfoDB.model.findOne({ 'gensisBlock.magic': dbName }, { _id: 0, gensisBlock: 1 })) as any
        if (!genesisInfo) throw 'genesisInfo not exist'
        const bfchainCore = coreHelper.getBfchainCore(genesisInfo.gensisBlock)
        const results = await this.__chainDataQueryUtil.queryTransactionBaseInfo(
            connect,
            bfchainCore,
            startHeight,
            endHeight,
            signature,
            senderId,
            recipientId,
            type
        )
        await connect.close()
        return results
    }

    //查询奖励
    async analyzeAward(dbName: string, startRound: number, endRound: number): Promise<AnalyzeAwardReturnData[]> {
        const connect = await this.__chainMongoClient.connectChainDB(dbName)
        const genesisInfo = (await this.__gensisBlockInfoDB.model.findOne({ 'gensisBlock.magic': dbName }, { _id: 0, gensisBlock: 1 })) as any
        if (!genesisInfo) throw 'genesisInfo not exist'
        const bfchainCore = coreHelper.getBfchainCore(genesisInfo.gensisBlock)
        const startHeight = bfchainCore.blockHelper.calcRoundStartHeight(startRound)
        let endHeight = bfchainCore.blockHelper.calcRoundEndHeight(endRound)
        let lastBlock = await connect.collection('blocks').findOne({}, { projection: { _id: 0, height: 1 }, sort: { height: -1 } })
        endHeight = endHeight > lastBlock.height ? lastBlock.height : endHeight
        const results = await this.__chainDataQueryUtil.analyzeAward(connect, bfchainCore, startHeight, endHeight)
        await connect.close()
        return results
    }

    async getChainHeight(dbName: string) {
        const connect = await this.__chainMongoClient.connectChainDB(dbName)
        const genesisInfo = (await this.__gensisBlockInfoDB.model.findOne({ 'gensisBlock.magic': dbName }, { _id: 0, gensisBlock: 1 })) as any
        if (!genesisInfo) throw 'genesisInfo not exist'
        const lastBlock = await connect.collection('blocks').findOne({}, { projection: { _id: 0, height: 1 }, sort: { height: -1 } })
        await connect.close()
        if (!lastBlock) return null
        return lastBlock.height
    }

    async queryTransactionBySignature(dbName: string, signature: string) {
        const connect = await this.__chainMongoClient.connectChainDB(dbName)
        const genesisInfo = (await this.__gensisBlockInfoDB.model.findOne({ 'gensisBlock.magic': dbName }, { _id: 0, gensisBlock: 1 })) as any
        if (!genesisInfo) throw 'genesisInfo not exist'
        const trs = await connect.collection('trs').findOne({ 'transaction.signature': signature }, { projection: { _id: 0 } })
        await connect.close()
        return trs
    }
}
