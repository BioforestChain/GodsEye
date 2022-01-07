import { Injectable, PromiseOut } from '@bfchain/util'
import { ChainMongoClient } from '../../db/mongo/chainMongoClient'
import { CustomError } from '../moduleError/customError'
import { ChainDataQueryUtil, TrsHelper } from './chainDataQueryUtil'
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
import { TRANSACTIONINBLOCKKEYS, TRANSACTIONQUERYKEY } from '@bfchain/pc-database-reader'

@Injectable()
export class ChainDataQueryApi {
    constructor(
        private __chainMongoClient: ChainMongoClient,
        private __chainDataQueryUtil: ChainDataQueryUtil,
        private __gensisBlockInfoDB: GensisBlockInfoDB,
        private __chainDataAnalysisResultDB: ChainDataAnalysisResultDB
    ) {}

    private _promiseOutMap: Map<string, PromiseOut<AnalyzeChainDataPagingReturnData> | undefined> = new Map()

    private async __getDBConnect(gensisBlockSignature: string, localDB: boolean) {
        let dbName = ''
        if (localDB) {
            const gensisBlock = await this.__gensisBlockInfoDB.getGensisBlockBySignature(gensisBlockSignature)
            const bfchainCore = coreHelper.getBfchainCore(gensisBlock as any)
            const netType = bfchainCore.config.initials === 'b' ? 'mainnet' : 'testnet'
            dbName = `${bfchainCore.config.chainName}_${netType}_${bfchainCore.config.blockPerRound}b_${bfchainCore.config.forgeInterval}s`
        } else {
            dbName = await this.__gensisBlockInfoDB.getChainTagBySignature(gensisBlockSignature)
        }
        return await this.__chainMongoClient.connectChainDB(dbName, localDB)
    }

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
        const dbData = await this.__chainDataAnalysisResultDB.findByQueryStringAndLimitAndOffset(queryString, limit, offset)
        const expires = new Date(Date.now() + CHAIN_DATA_ANALYSIS_DATA_VALID_TIME)
        if (dbData && dbData.length) {
            const results = []
            for (let subData of dbData) {
                results.push(subData.result)
            }
            logger.debug(`get chainDataAnalysisResult from db :${queryString}`)
            // await this.__chainDataAnalysisResultDB.model.updateOne({ queryString }, { $set: { expires } })
            // return { results: dbData.results, count: dbData.count, id: dbData._id }
            const count = await this.__chainDataAnalysisResultDB.getCountByQueryString(queryString)
            return { results, count, id: queryString }
        } else {
            if (this._promiseOutMap.get(queryString)) {
                logger.debug(`wait promiseOut :${queryString}`)
                const data = await this._promiseOutMap.get(queryString)!.promise
                return data
            }
            const analyzePromiseOut = new PromiseOut<AnalyzeChainDataPagingReturnData>()
            this._promiseOutMap.set(queryString, analyzePromiseOut)
            try {
                const func = this[funcName].bind(this) as Function
                const results = await func(...args)
                const insertDatas = []
                let index = 0
                for (let result of results) {
                    insertDatas.push({ queryString, result, expires, index: index++ })
                }
                await this.__chainDataAnalysisResultDB.model.insertMany(insertDatas)
                // const chainDataAnalysisResult = new this.__chainDataAnalysisResultDB.model({ queryString, results, count: results.length, expires })
                // const newInfo = await chainDataAnalysisResult.save()
                // const returnData = { results: results.slice(offset, limit + offset), count: results.length, id: newInfo._id }
                const returnData = { results: results.slice(offset, limit + offset), count: results.length, id: queryString }
                analyzePromiseOut.resolve(returnData)
                // this._promiseOutMap.set(queryString, undefined)
                return returnData
            } catch (e) {
                analyzePromiseOut.reject(e)
                throw e
            } finally {
                this._promiseOutMap.set(queryString, undefined)
            }
        }
    }

    //最终权益
    async analyzeAssets(
        localDB: boolean,
        gensisBlockSignature: string,
        address: string,
        startHeight: number,
        endHeight: number
    ): Promise<AnalyzeAssetsReturnData[]> {
        const gensisBlock = await this.__gensisBlockInfoDB.getGensisBlockBySignature(gensisBlockSignature)
        const bfchainCore = coreHelper.getBfchainCore(gensisBlock as any)
        if (!bfchainCore.accountBaseHelper.isAddress(address)) throw new CustomError(RESPONSE_CODE.COMMON_REQUEST_ARGS_UNQUALIFIED, 'address invalid')
        const connect = await this.__getDBConnect(gensisBlockSignature, localDB)
        let lastBlock = await connect.collection('blocks').findOne({}, { projection: { _id: 0, height: 1 }, sort: { height: -1 } })
        if (!lastBlock) {
            return []
        }
        endHeight = endHeight > lastBlock.height ? lastBlock.height : endHeight
        const results = []
        const trsHelper = new TrsHelper(connect, bfchainCore)
        const delegateTrs = await trsHelper.findOne(
            {
                [TRANSACTIONQUERYKEY['transaction.senderId']]: address,
                [TRANSACTIONQUERYKEY['transaction.type']]: bfchainCore.transactionHelper.DELEGATE,
                [TRANSACTIONINBLOCKKEYS.height]: { $lte: endHeight },
            },
            {
                projection: {
                    _id: 0,
                    [TRANSACTIONINBLOCKKEYS.height]: 1,
                },
            }
        )
        const frozenTrs = await trsHelper.findOne(
            {
                [TRANSACTIONQUERYKEY['transaction.senderId']]: address,
                [TRANSACTIONINBLOCKKEYS.height]: { $lte: endHeight },
                //尽量使用in而不是or  in适用于同字段
                [TRANSACTIONQUERYKEY['transaction.type']]: {
                    $in: [
                        bfchainCore.transactionHelper.EMIGRATE_ASSET,
                        bfchainCore.transactionHelper.ISSUE_ASSET,
                        bfchainCore.transactionHelper.REGISTER_CHAIN,
                    ],
                },
                // $or: [
                //     { 'transaction.type': bfchainCore.transactionHelper.EMIGRATE_ASSET },
                //     { 'transaction.type': bfchainCore.transactionHelper.ISSUE_ASSET },
                //     { 'transaction.type': bfchainCore.transactionHelper.REGISTER_CHAIN },
                // ],
            },
            {
                projection: {
                    _id: 0,
                    [TRANSACTIONQUERYKEY['transaction.type']]: 1,
                    [TRANSACTIONINBLOCKKEYS.height]: 1,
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
    async analyzeAwardDetail(
        localDB: boolean,
        gensisBlockSignature: string,
        address: string,
        startHeight: number,
        endHeight: number
    ): Promise<AnalyzeAwardDetailReturnData[]> {
        const gensisBlock = await this.__gensisBlockInfoDB.getGensisBlockBySignature(gensisBlockSignature)
        const bfchainCore = coreHelper.getBfchainCore(gensisBlock as any)
        if (!bfchainCore.accountBaseHelper.isAddress(address)) throw new CustomError(RESPONSE_CODE.COMMON_REQUEST_ARGS_UNQUALIFIED, 'address invalid')
        const connect = await this.__getDBConnect(gensisBlockSignature, localDB)
        let lastBlock = await connect.collection('blocks').findOne({}, { projection: { _id: 0, height: 1 }, sort: { height: -1 } })
        if (!lastBlock) {
            return []
        }
        endHeight = endHeight > lastBlock.height ? lastBlock.height : endHeight
        let promiseTmpArr = []
        let results = []
        const concurrency = 5
        for (let i = startHeight; i <= endHeight; i++) {
            // promiseArr.push(this.__chainDataQueryUtil.calcAwardDetail(connect, bfchainCore, address, i))
            promiseTmpArr.push(this.__chainDataQueryUtil.calcAwardDetail(connect, bfchainCore, address, i))
            if (promiseTmpArr.length >= concurrency || i === endHeight) {
                results.push(...(await Promise.all(promiseTmpArr)))
                promiseTmpArr = []
            }
        }
        // let results = await Promise.all(promiseArr)
        results = results
            .filter((x) => {
                return x.voteAward !== '0' || x.forgeAward !== '0'
            })
            .sort((a, b) => {
                //投票奖励+锻块奖励大的拍前面
                if (BigInt(a.voteAward) + BigInt(a.forgeAward) > BigInt(b.voteAward) + BigInt(b.forgeAward)) return -1
                return 1
            })
        await connect.close()
        return results
    }

    //掉块信息
    async analyzeDropBlock(localDB: boolean, gensisBlockSignature: string, startHeight: number, endHeight: number): Promise<AnalyzeDropBlockReturnData[]> {
        if (startHeight <= 1) throw new Error('startHeight need gt 1')
        const gensisBlock = await this.__gensisBlockInfoDB.getGensisBlockBySignature(gensisBlockSignature)
        const bfchainCore = coreHelper.getBfchainCore(gensisBlock as any)
        const connect = await this.__getDBConnect(gensisBlockSignature, localDB)
        let lastBlock = await connect.collection('blocks').findOne({}, { projection: { _id: 0, height: 1 }, sort: { height: -1 } })
        if (!lastBlock) {
            return []
        }
        endHeight = endHeight > lastBlock.height ? lastBlock.height : endHeight
        const blocks = await connect
            .collection('blocks')
            .find({ height: { $gte: startHeight - 1, $lte: endHeight } }, { projection: { _id: 0, timestamp: 1, height: 1 } })
            .toArray()
        let blockCache: any = {}
        for (let block of blocks) {
            blockCache[block.height] = block
        }
        let promiseTmpArr = []
        let results = []
        const concurrency = 5
        for (let i = startHeight; i <= endHeight; i++) {
            promiseTmpArr.push(this.__chainDataQueryUtil.calcDropBlock(connect, bfchainCore, i, blockCache))
            if (promiseTmpArr.length >= concurrency || i === endHeight) {
                results.push(...(await Promise.all(promiseTmpArr)))
                promiseTmpArr = []
            }
        }
        results = results.filter((x) => {
            x.dropCount > 0
        })
        await connect.close()
        return results
    }

    //事件相关
    async analyzeQueryTransaction(
        localDB: boolean,
        gensisBlockSignature: string,
        startHeight: number,
        endHeight: number,
        signature?: string,
        senderId?: string,
        recipientId?: string,
        type?: string
    ): Promise<AnalyzeQueryTransactionReturnData[]> {
        const connect = await this.__getDBConnect(gensisBlockSignature, localDB)
        const gensisBlock = await this.__gensisBlockInfoDB.getGensisBlockBySignature(gensisBlockSignature)
        const bfchainCore = coreHelper.getBfchainCore(gensisBlock as any)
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
    async analyzeAward(localDB: boolean, gensisBlockSignature: string, startRound: number, endRound: number): Promise<AnalyzeAwardReturnData[]> {
        const gensisBlock = await this.__gensisBlockInfoDB.getGensisBlockBySignature(gensisBlockSignature)
        const connect = await this.__getDBConnect(gensisBlockSignature, localDB)
        const bfchainCore = coreHelper.getBfchainCore(gensisBlock as any)
        const startHeight = bfchainCore.blockHelper.calcRoundStartHeight(startRound)
        let endHeight = bfchainCore.blockHelper.calcRoundEndHeight(endRound)
        let lastBlock = await connect.collection('blocks').findOne({}, { projection: { _id: 0, height: 1 }, sort: { height: -1 } })
        if (!lastBlock) {
            return []
        }
        endHeight = endHeight > lastBlock.height ? lastBlock.height : endHeight
        const results = (await this.__chainDataQueryUtil.analyzeAward(connect, bfchainCore, startHeight, endHeight)).sort((a, b) => {
            //截至高度最终权益值大的排前面
            if (BigInt(a.assets) > BigInt(b.assets)) return -1
            return 1
        })
        await connect.close()
        return results
    }

    async getChainHeight(localDB: boolean, gensisBlockSignature: string) {
        const connect = await this.__getDBConnect(gensisBlockSignature, localDB)
        const lastBlock = await connect.collection('blocks').findOne({}, { projection: { _id: 0, height: 1 }, sort: { height: -1 } })
        await connect.close()
        if (!lastBlock) return null
        return lastBlock.height
    }

    async queryTransactionBySignature(localDB: boolean, gensisBlockSignature: string, signature: string) {
        const gensisBlock = await this.__gensisBlockInfoDB.getGensisBlockBySignature(gensisBlockSignature)
        const bfchainCore = coreHelper.getBfchainCore(gensisBlock as any)
        const connect = await this.__getDBConnect(gensisBlockSignature, localDB)
        const trsHelper = new TrsHelper(connect, bfchainCore)
        const trs = await trsHelper.findOne({ [TRANSACTIONQUERYKEY['transaction.signature']]: signature }, { projection: { _id: 0 } })
        await connect.close()
        return trs
    }
}
