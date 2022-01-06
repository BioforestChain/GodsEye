import { Injectable } from '@bfchain/util'
import { Connection, FilterQuery } from 'mongoose'
import { BFChainCore, TRANSACTION_TYPES_BASE } from '@bfchain/core'
import { AnalyzeAssetsReturnData, ACCOUNT_STATUS, ADDRESS_TYPE, AnalyzeQueryTransactionReturnData } from './types'
import { TRANSACTIONINBLOCKKEYS, TRANSACTIONQUERYKEY, BFChainPCDatabaseReader } from '@bfchain/pc-database-reader'
import { FindOneOptions } from 'mongodb'

export class TrsHelper {
    public databaseReader: BFChainPCDatabaseReader
    constructor(public connect: Connection, public bfchainCore: BFChainCore) {
        this.databaseReader = new BFChainPCDatabaseReader(this.bfchainCore.config.magic, this.bfchainCore.transactionHelper)
    }

    decompressionTransactionInBlock(trsInBlockJson: BFChainPCDatabaseReader.CompressedTransactionInBlockMongoModel) {
        return this.databaseReader.decompressionTransactionInBlock(trsInBlockJson)
    }

    async findOne(
        filter: FilterQuery<BFChainPCDatabaseReader.CompressedTransactionInBlockMongoModel>,
        options?: FindOneOptions<BFChainPCDatabaseReader.CompressedTransactionInBlockMongoModel>
    ) {
        const tables = await this.connect.db.collections()
        for (const table of tables) {
            const tableName = table.collectionName
            if (tableName.startsWith('trs_')) {
                let result = await this.connect.collection(tableName).findOne(filter, options)
                if (result !== null) {
                    return this.decompressionTransactionInBlock(result)
                }
            }
        }
    }

    async find(
        filter: FilterQuery<BFChainPCDatabaseReader.CompressedTransactionInBlockMongoModel>,
        options: FindOneOptions<BFChainPCDatabaseReader.CompressedTransactionInBlockMongoModel>
    ) {
        let results: BFChainPCDatabaseReader.CompressedTransactionInBlockMongoModel[] = []
        const tables = await this.connect.db.collections()
        for (const table of tables) {
            const tableName = table.collectionName
            if (tableName.startsWith('trs_')) {
                const result = await this.connect.collection(tableName).find(filter, options).toArray()
                results = results.concat(result)
            }
        }
        return results.map((v) => this.decompressionTransactionInBlock(v))
    }
}

@Injectable()
export class ChainDataQueryUtil {
    constructor() {}

    /**
     * 根据交易类型计算资产变动
     * @param asset
     * @param type
     */
    private _calcAssetChangeByAssetAndType(asset: any, type: TRANSACTION_TYPES_BASE) {
        const result: any = {}
        switch (type) {
            case TRANSACTION_TYPES_BASE.DAPP_PURCHASING: {
                result[asset['dappPurchasing']['dappAsset']['purchaseAsset']['assetType']] = asset['dappPurchasing']['dappAsset']['purchaseAsset']['amount']
                break
            }

            // case TRANSACTION_TYPES_BASE.ISSUE_ASSET: {
            //     break
            // }

            case TRANSACTION_TYPES_BASE.TRANSFER_ASSET: {
                result[asset['transferAsset']['assetType']] = asset['transferAsset']['amount']
                break
            }

            case TRANSACTION_TYPES_BASE.DESTORY_ASSET: {
                result[asset['destoryAsset']['assetType']] = asset['destoryAsset']['amount']
                break
            }

            case TRANSACTION_TYPES_BASE.GIFT_ASSET: {
                result[asset['giftAsset']['assetType']] = asset['giftAsset']['amount']
                break
            }

            case TRANSACTION_TYPES_BASE.GRAB_ASSET: {
                result[asset['grabAsset']['giftAsset']['assetType']] = asset['grabAsset']['amount']
                break
            }

            case TRANSACTION_TYPES_BASE.TRUST_ASSET: {
                result[asset['trustAsset']['assetType']] = asset['trustAsset']['amount']
                break
            }

            case TRANSACTION_TYPES_BASE.SIGN_FOR_ASSET: {
                result[asset['signForAsset']['trustAsset']['assetType']] = asset['signForAsset']['trustAsset']['amount']
                break
            }

            // case TRANSACTION_TYPES_BASE.EMIGRATE_ASSET: {
            //     break
            // }

            // case TRANSACTION_TYPES_BASE.IMMIGRATE_ASSET: {
            //     break
            // }

            case TRANSACTION_TYPES_BASE.TO_EXCHANGE_ASSET: {
                result[asset['toExchangeAsset']['toExchangeAsset']] = asset['toExchangeAsset']['toExchangeNumber']
                break
            }

            case TRANSACTION_TYPES_BASE.BE_EXCHANGE_ASSET: {
                result[asset['beExchangeAsset']['exchangeAsset']['beExchangeAsset']] = asset['beExchangeAsset']['beExchangeNumber']
                result[asset['beExchangeAsset']['exchangeAsset']['toExchangeAsset']] = asset['beExchangeAsset']['toExchangeNumber']
                break
            }

            case TRANSACTION_TYPES_BASE.TO_EXCHANGE_SPECIAL_ASSET: {
                result[asset['toExchangeSpecialAsset']['toExchangeAsset']] = asset['toExchangeSpecialAsset']['exchangeNumber']
                break
            }

            case TRANSACTION_TYPES_BASE.BE_EXCHANGE_SPECIAL_ASSET: {
                result[asset['beExchangeSpecialAsset']['exchangeSpecialAsset']['beExchangeAsset']] =
                    asset['beExchangeSpecialAsset']['exchangeSpecialAsset']['exchangeNumber']
                break
            }
            default:
                break
        }
        return result
    }

    /**
     * 计算余额
     * @param connect
     * @param bfchainCore
     * @param address
     * @param height
     * @param myVoteAward
     * @param myForgeAward
     */
    private async _calcAccountAssets(
        connect: Connection,
        bfchainCore: BFChainCore,
        address: string,
        height: number,
        isGenesisAddress: boolean = false,
        myVoteAward?: bigint,
        myForgeAward?: bigint
    ) {
        let realAmount = BigInt(0)
        const trsHelper = new TrsHelper(connect, bfchainCore)
        // 作为接收账户的交易
        const indocs = await trsHelper.find(
            {
                [TRANSACTIONQUERYKEY['transaction.recipientId']]: address,
                [TRANSACTIONINBLOCKKEYS.height]: { $lte: height },
            },
            {
                projection: {
                    _id: 0,
                    [TRANSACTIONQUERYKEY['transaction.type']]: 1,
                    [TRANSACTIONQUERYKEY['transaction.asset']]: 1,
                },
            }
        )
        if (!indocs) {
            throw new Error(`Failed to get accounts from database`)
        }

        for (const doc of indocs) {
            const tr = doc.transaction
            // 其他账户转移资产到指定账户上
            if (tr.type === bfchainCore.transactionHelper.TRANSFER_ASSET) {
                realAmount += BigInt((tr as BFChainCore.TransferAssetTransactionJSON).asset.transferAsset.amount)
                continue
            }
            if (tr.type === bfchainCore.transactionHelper.GRAB_ASSET) {
                continue
            }
        }
        // 作为发起账户的交易
        const outdocs = await trsHelper.find(
            {
                [TRANSACTIONQUERYKEY['transaction.senderId']]: address,
                [TRANSACTIONINBLOCKKEYS.height]: { $lte: height },
            },
            {
                projection: {
                    _id: 0,
                    [TRANSACTIONQUERYKEY['transaction.type']]: 1,
                    [TRANSACTIONQUERYKEY['transaction.fee']]: 1,
                    [TRANSACTIONQUERYKEY['transaction.asset']]: 1,
                },
            }
        )
        if (!outdocs) {
            throw new Error(`Failed to get accounts from database`)
        }

        for (const doc of outdocs) {
            const tr = doc.transaction
            // 获取资产赠送交易，累加获得资产，扣除手续费
            if (tr.type === bfchainCore.transactionHelper.GRAB_ASSET) {
                realAmount += BigInt((tr as BFChainCore.GrabAssetTransactionJSON).asset.grabAsset.amount)
                realAmount -= BigInt(tr.fee)
                continue
            }
            // 资产转移，扣除手续费和转出资产数量
            if (tr.type === bfchainCore.transactionHelper.TRANSFER_ASSET) {
                realAmount -= BigInt((tr as BFChainCore.TransferAssetTransactionJSON).asset.transferAsset.amount)
                realAmount -= BigInt(tr.fee)
                continue
            }
            // 资产赠送交易，扣除赠送的资产和手续费
            if (tr.type === bfchainCore.transactionHelper.GIFT_ASSET) {
                realAmount -= BigInt((tr as BFChainCore.TransactionJSON<BFChainCore.GiftAssetAssetJSON>).asset.giftAsset.amount)
                realAmount -= BigInt(tr.fee)
                continue
            }
            realAmount -= BigInt(tr.fee)
        }

        // 获取账户的资产赠送交易
        const giftdocs = await trsHelper.find(
            {
                [TRANSACTIONQUERYKEY['transaction.type']]: bfchainCore.transactionHelper.GIFT_ASSET,
                [TRANSACTIONQUERYKEY['transaction.senderId']]: address,
                [TRANSACTIONINBLOCKKEYS.height]: { $lte: height },
            },
            {
                projection: {
                    _id: 0,
                    [TRANSACTIONQUERYKEY['transaction.asset']]: 1,
                    [TRANSACTIONQUERYKEY['transaction.signature']]: 1,
                },
            }
        )
        if (!giftdocs) {
            throw new Error(`Failed to get accounts from database`)
        }

        for (const giftdoc of giftdocs) {
            const transaction = giftdoc.transaction as BFChainCore.TransactionJSON<BFChainCore.GiftAssetAssetJSON>

            const giftAsset = transaction.asset.giftAsset
            const { totalGrabableTimes, amount } = giftAsset
            const signature = transaction.signature

            // 获取该笔交易的所有获取资产赠送的交易
            const grabdocs = await trsHelper.find(
                {
                    [TRANSACTIONQUERYKEY['transaction.storageValue']]: signature,
                },
                {
                    projection: {
                        _id: 0,
                        [TRANSACTIONQUERYKEY['transaction.asset']]: 1,
                        [TRANSACTIONQUERYKEY['transaction.senderId']]: 1,
                        [TRANSACTIONQUERYKEY['transaction.effectiveBlockHeight']]: 1,
                    },
                }
            )
            if (!grabdocs) {
                throw new Error(`Failed to get accounts from database`)
            }

            let spendAssets = BigInt(0)
            for (const grabdoc of grabdocs) {
                const transaction = grabdoc.transaction as BFChainCore.TransactionJSON<BFChainCore.GrabAssetAssetJSON>
                spendAssets += BigInt(transaction.asset.grabAsset.amount)
            }
            const remainAsset = BigInt(amount) - spendAssets

            const existTrs = await trsHelper.findOne({
                [TRANSACTIONQUERYKEY['transaction.senderId']]: address,
                [TRANSACTIONINBLOCKKEYS.height]: {
                    $gt: transaction.effectiveBlockHeight,
                    $lt: height,
                },
            })

            const isExprired = height > transaction.effectiveBlockHeight
            if (isExprired) {
                // 在过期和指定高度之间没有发起任何交易，则该笔冻结没有解冻
                if (!existTrs) {
                    continue
                }
            } else {
                // 红包次数用完需要解冻
                if (totalGrabableTimes > grabdocs.length) {
                    continue
                }
            }
            realAmount += remainAsset
        }
        if (myVoteAward === undefined || myForgeAward === undefined) {
            const promiseArr = []
            myVoteAward = BigInt(0)
            myForgeAward = BigInt(0)
            const { blockCache, voteCache } = await this._generateBlockCacheAndVoteCache(connect, bfchainCore, 1, height)
            for (let i = 1; i <= height; i++) {
                promiseArr.push(this._calcAddressVoteAwardAndForgeAward(connect, bfchainCore, i, blockCache, voteCache, address))
            }
            const results = await Promise.all(promiseArr)
            for (let { voteAward, forgeAward } of results) {
                myVoteAward += voteAward
                myForgeAward += forgeAward
            }
        }
        realAmount = realAmount + myVoteAward + myForgeAward
        //俺是创世账户 加钱
        if (isGenesisAddress) realAmount += BigInt(bfchainCore.config.genesisAmount)

        return realAmount
    }

    /**
     * 生成generatorInfos
     * @param bfchainCore
     * @param blockCache
     */
    private async _generateGeneratorInfos(bfchainCore: BFChainCore, blockCache: Map<number, any>) {
        const generatorInfos: { [key: string]: any[] } = {}
        for (let height of blockCache.keys()) {
            const block = blockCache.get(height)
            const round = bfchainCore.blockHelper.calcRoundByHeight(height)
            const generator = block.generator
            const key = `${round}_${generator}`
            if (!generatorInfos[key]) generatorInfos[key] = []
            generatorInfos[key].push(block)
        }
        return generatorInfos
    }

    /**
     * 高速计算账户的投票总奖励
     * @param bfchainCore
     * @param trsArray
     * @param generatorInfos
     * @param address
     */
    private async _calcAddressHistroyVoteAward(bfchainCore: BFChainCore, trsArray: any[], generatorInfos: { [key: string]: any[] }, address: string) {
        let totalVoteAward = BigInt(0)
        const voteInfo: { [key: string]: bigint } = {}
        for (let trs of trsArray) {
            if (trs.transaction.senderId === address) {
                const round = bfchainCore.blockHelper.calcRoundByHeight(trs.height) + 1 //+1因为直接算出获取奖励的轮次
                const recipientId = trs.transaction.recipientId
                const key = `${round}_${recipientId}`
                if (!voteInfo[key] && voteInfo[key] !== BigInt(0)) voteInfo[key] = BigInt(0)
                voteInfo[key] += BigInt(trs.transaction.asset.vote.equity)
            }
        }
        for (let key in voteInfo) {
            const blocks = generatorInfos[key]
            if (blocks) {
                const equity = voteInfo[key]
                for (let block of blocks) {
                    const totalEquity = BigInt(block.generatorEquity)
                    let { vrewards } = bfchainCore.blockHelper.calcForgingAndVotingReward(block, [], totalEquity)
                    totalVoteAward += bfchainCore.blockHelper.calcVotingRewards(equity, totalEquity, vrewards)
                }
            }
        }
        return totalVoteAward
    }

    /**
     * 计算没加remain的打块总奖励
     * @param bfchainCore
     * @param blockCache
     * @param address
     */
    private async _calcAddressHistroyApproximateForgeAward(bfchainCore: BFChainCore, blockCache: Map<number, any>, address: string) {
        let totalForgetAward = BigInt(0)
        for (let height of blockCache.keys()) {
            const block = blockCache.get(height)
            const totalEquity = BigInt(block.generatorEquity)
            const generator = block.generator
            if (generator === address) {
                let { reward } = bfchainCore.blockHelper.calcForgingAndVotingReward(block, [], totalEquity)
                totalForgetAward += reward
            }
        }
        return totalForgetAward
    }

    /**
     * 精确计算对应地址在某高度的投票奖励和打块奖励
     * @param connect
     * @param bfchainCore
     * @param height
     * @param blockCache
     * @param voteCache
     * @param address
     */
    private async _calcAddressVoteAwardAndForgeAward(
        connect: Connection,
        bfchainCore: BFChainCore,
        height: number,
        blockCache: Map<number, any>,
        voteCache: Map<string, { address: string; equity: bigint }[]>,
        address: string
    ) {
        const block = blockCache.get(height)
        if (!block) throw 'block not exist in cache'
        // ||            (await connect
        //     .collection('blocks')
        //     .findOne({ height }, { projection: { _id: 0, totalFee: 1, reward: 1, generatorPublicKey: 1, height: 1, 'generatorEquity': 1 } }))
        let forgeAward = BigInt(0)
        let voteAward = BigInt(0)
        const generator = block.generator
        const totalEquity = BigInt(block.generatorEquity)
        const round = bfchainCore.blockHelper.calcRoundByHeight(height)
        const voteInfos = voteCache.get(`${round - 1}_${generator}`) || []
        const addressesEquity: { [key: string]: bigint } = {}
        for (let { address, equity } of voteInfos) {
            if (!addressesEquity[address]) addressesEquity[address] = BigInt(0)
            addressesEquity[address] += equity
        }
        let { reward, vrewards } = bfchainCore.blockHelper.calcForgingAndVotingReward(block, [], totalEquity)
        if (addressesEquity[address]) voteAward = bfchainCore.blockHelper.calcVotingRewards(addressesEquity[address], totalEquity, vrewards)
        if (generator === address) {
            if (height !== 1 && totalEquity > BigInt(0)) {
                let remain = vrewards
                for (let address in addressesEquity) {
                    const equity = addressesEquity[address]
                    const asset = bfchainCore.blockHelper.calcVotingRewards(equity, totalEquity, vrewards)
                    remain -= asset
                }
                reward += remain
            }
            forgeAward = reward
        }
        return { voteAward, forgeAward }
    }

    /**
     * 精确计算的投票奖励和打块奖励
     * @param connect
     * @param bfchainCore
     * @param height
     * @param blockCache
     * @param voteCache
     */
    private async _calcVoteAwardAndforgeAward(
        connect: Connection,
        bfchainCore: BFChainCore,
        height: number,
        blockCache: Map<number, any>,
        voteCache: Map<string, { address: string; equity: bigint }[]>
    ) {
        const block = blockCache.get(height)
        if (!block) throw 'block not exist in cache'
        // ||            (await connect
        //     .collection('blocks')
        //     .findOne({ height }, { projection: { _id: 0, totalFee: 1, reward: 1, generatorPublicKey: 1, height: 1, 'generatorEquity': 1 } }))
        let totalEquity = BigInt(block.generatorEquity)
        const generator = block.generator
        const round = bfchainCore.blockHelper.calcRoundByHeight(height)
        const voteInfos = voteCache.get(`${round - 1}_${generator}`) || []
        const addressesEquity: { [key: string]: bigint } = {}
        for (let { address, equity } of voteInfos) {
            if (!addressesEquity[address]) addressesEquity[address] = BigInt(0)
            addressesEquity[address] += equity
        }
        let { reward, vrewards } = bfchainCore.blockHelper.calcForgingAndVotingReward(block, [], totalEquity)
        let remain = vrewards
        const addressesAsset: { [key: string]: bigint } = {}
        for (let address in addressesEquity) {
            const equity = addressesEquity[address]
            const asset = bfchainCore.blockHelper.calcVotingRewards(equity, totalEquity, vrewards)
            addressesAsset[address] = asset
            remain -= asset
        }
        if (height !== 1 && totalEquity > BigInt(0)) reward += remain
        const result = {
            voteAwards: addressesAsset,
            forgeAwards: { [generator]: reward },
        }
        return result
    }

    /**
     * 计算某高度范围内地址的手续费总和
     * @param connect
     * @param bfchainCore
     * @param address
     * @param startHeight
     * @param endHeight
     */
    async _calcTotalFeeByAddressAndHeightRange(connect: Connection, bfchainCore: BFChainCore, address: string, startHeight: number, endHeight: number) {
        const trsHelper = new TrsHelper(connect, bfchainCore)
        const trsArray = await trsHelper.find(
            { [TRANSACTIONQUERYKEY['transaction.senderId']]: address, [TRANSACTIONINBLOCKKEYS.height]: { $gte: startHeight, $lte: endHeight } },
            { projection: { _id: 0, [TRANSACTIONQUERYKEY['transaction.fee']]: 1 } }
        )
        let totalFee = BigInt(0)
        for (let tr of trsArray) {
            totalFee += BigInt(tr.transaction.fee)
        }
        return totalFee
    }

    /**
     * 生成区块和投票信息缓存,用于后续的计算
     * @param connect
     * @param bfchainCore
     * @param startHeight
     * @param endHeight
     * @param address
     */
    async _generateBlockCacheAndVoteCache(connect: Connection, bfchainCore: BFChainCore, startHeight: number, endHeight: number, address?: string) {
        const blockCache = new Map<number, any>()
        const voteCache = new Map<string, { address: string; equity: bigint }[]>()
        // console.time('time:1')
        const blocks = await connect
            .collection('blocks')
            .find(
                { height: { $lte: endHeight, $gte: startHeight } },
                {
                    projection: {
                        _id: 0,
                        'transactionInfo.statisticInfo.totalFee': 1,
                        totalFee: 1,
                        reward: 1,
                        generatorPublicKey: 1,
                        height: 1,
                        generatorEquity: 1,
                    },
                }
            )
            .toArray()
        // console.timeEnd('time:1')
        // console.time('time:2')
        for (let block of blocks) {
            block.generator = await bfchainCore.accountBaseHelper.getAddressFromPublicKeyString(block.generatorPublicKey)
            block.totalFee = block.hasOwnProperty('totalFee') ? block.totalFee : block.transactionInfo.statisticInfo.totalFee
            // block.generator = await bfchainCore.accountBaseHelper.getAddressFromPublicKeyString(block.generatorPublicKey, 'b' as any) //测试用
            blockCache.set(block.height, block)
        }
        // console.timeEnd('time:2')
        const endHeightRoundStartHeight = bfchainCore.blockHelper.calcRoundStartHeightByHeight(endHeight)
        const queryEndHeight = endHeightRoundStartHeight - 1
        const startHeightRoundStartHeight = bfchainCore.blockHelper.calcRoundStartHeightByHeight(startHeight)
        const queryStartHeight = startHeightRoundStartHeight - bfchainCore.blockHelper.config.blockPerRound
        const query: FilterQuery<BFChainPCDatabaseReader.CompressedTransactionInBlockMongoModel> = {
            [TRANSACTIONINBLOCKKEYS.height]: { $gte: queryStartHeight, $lte: queryEndHeight },
            [TRANSACTIONQUERYKEY['transaction.type']]: bfchainCore.transactionHelper.VOTE,
            [`${TRANSACTIONQUERYKEY['transaction.asset']}.vote.equity`]: { $ne: '0' },
        }
        if (address) {
            query[TRANSACTIONQUERYKEY['transaction.senderId']] = address
        }
        // console.time('time:3')
        const trsHelper = new TrsHelper(connect, bfchainCore)
        const trsArray = await trsHelper.find(query, {
            projection: {
                _id: 0,
                [TRANSACTIONQUERYKEY['transaction.senderId']]: 1,
                [TRANSACTIONINBLOCKKEYS.height]: 1,
                [TRANSACTIONQUERYKEY['transaction.recipientId']]: 1,
                [`${TRANSACTIONQUERYKEY['transaction.asset']}.vote.equity`]: 1,
            },
        })
        // console.timeEnd('time:3')
        // console.time('time:5')
        // const trsArray = queryTrsArrya.filter(trs => trs.transaction.asset.vote.equity !== '0')
        // console.timeEnd('time:5')
        // console.time('time:4')
        for (let tr of trsArray) {
            const round = bfchainCore.blockHelper.calcRoundByHeight(tr.height)
            const transaction = tr.transaction as BFChainCore.TransactionJSON<BFChainCore.VoteAssetJSON>
            const recipientId = transaction.recipientId
            const key = `${round}_${recipientId}`
            let arr = voteCache.get(key)
            if (!arr) arr = []
            arr.push({
                address: transaction.senderId,
                equity: BigInt(transaction.asset.vote.equity),
            })
            voteCache.set(key, arr)
        }
        // console.timeEnd('time:4')
        return { blockCache, voteCache, trsArray }
    }

    async queryAssetsByHeight(
        connect: Connection,
        bfchainCore: BFChainCore,
        address: string,
        height: number,
        blockCache: Map<number, any>,
        voteCache: Map<
            string,
            {
                address: string
                equity: bigint
            }[]
        >,
        lastHeightData?: AnalyzeAssetsReturnData
    ): Promise<AnalyzeAssetsReturnData> {
        let totalData: AnalyzeAssetsReturnData = {
            address,
            height,
            assets: '0',
            totalFee: '0',
            voteAward: '0',
            forgeAward: '0',
            isDelegate: false,
            accountStatus: ACCOUNT_STATUS.NORMAL,
        }
        const gensisBlock = blockCache.get(1)
        let isGenesisAddress = false
        if (gensisBlock.generator === address) isGenesisAddress = true
        if (!lastHeightData) {
            const promiseArr = []
            let myVoteAward = BigInt(0)
            let myForgeAward = BigInt(0)
            for (let i = 1; i <= height; i++) {
                promiseArr.push(this._calcAddressVoteAwardAndForgeAward(connect, bfchainCore, i, blockCache, voteCache, address))
            }
            const results = await Promise.all(promiseArr)
            for (let { voteAward, forgeAward } of results) {
                myVoteAward += voteAward
                myForgeAward += forgeAward
            }
            const asset = await this._calcAccountAssets(connect, bfchainCore, address, height, isGenesisAddress, myVoteAward, myForgeAward)
            const totalFee = await this._calcTotalFeeByAddressAndHeightRange(connect, bfchainCore, address, 1, height)
            totalData.voteAward = myVoteAward.toString()
            totalData.forgeAward = myForgeAward.toString()
            totalData.totalFee = totalFee.toString()
            totalData.assets = asset.toString()
        } else {
            const { voteAward, forgeAward } = await this._calcAddressVoteAwardAndForgeAward(connect, bfchainCore, height, blockCache, voteCache, address)
            const totalFee = await this._calcTotalFeeByAddressAndHeightRange(connect, bfchainCore, address, height, height)
            totalData.totalFee = (BigInt(lastHeightData.totalFee) + totalFee).toString()
            let myVoteAward = BigInt(lastHeightData.voteAward)
            let myForgeAward = BigInt(lastHeightData.forgeAward)
            myVoteAward += voteAward
            myForgeAward += forgeAward
            const asset = await this._calcAccountAssets(connect, bfchainCore, address, height, isGenesisAddress, myVoteAward, myForgeAward)
            totalData.voteAward = myVoteAward.toString()
            totalData.forgeAward = myForgeAward.toString()
            totalData.assets = asset.toString()
        }
        return totalData
    }

    async calcAwardDetail(connect: Connection, bfchainCore: BFChainCore, address: string, height: number) {
        const { blockCache, voteCache } = await this._generateBlockCacheAndVoteCache(connect, bfchainCore, height, height)
        const { voteAward, forgeAward } = await this._calcAddressVoteAwardAndForgeAward(connect, bfchainCore, height, blockCache, voteCache, address)
        const result = {
            address,
            height,
            voteAward: '0',
            forgeAward: '0',
        }
        result.forgeAward = forgeAward.toString()
        result.voteAward = voteAward.toString()
        return result
    }

    async calcDropBlock(connect: Connection, bfchainCore: BFChainCore, height: number, blockCache: any) {
        if (height <= 1) throw 'height need gt 1'
        const blockGetter = async (height: number) => {
            if (blockCache[height]) {
                return blockCache[height]
            }
            const block = await connect.collection('blocks').findOne({ height }, { projection: { _id: 0, timestamp: 1 } })
            blockCache[height] = block
            return block
        }
        const block = await blockGetter(height)
        if (!block) throw 'block not exist'
        const lastBlock = await blockGetter(height - 1)
        const missBlockCount = (block.timestamp - lastBlock.timestamp) / bfchainCore.config.forgeInterval - 1
        const result = {
            dropCount: missBlockCount,
            height,
        }
        return result
    }

    async queryTransactionBaseInfo(
        connect: Connection,
        bfchainCore: BFChainCore,
        startHeight: number,
        endHeight: number,
        signature?: string,
        senderId?: string,
        recipientId?: string,
        type?: string
    ) {
        const query: FilterQuery<BFChainPCDatabaseReader.CompressedTransactionInBlockMongoModel> = {
            [TRANSACTIONINBLOCKKEYS.height]: { $gte: startHeight, $lte: endHeight },
        }
        if (signature) query[TRANSACTIONQUERYKEY['transaction.signature']] = signature
        if (type) query[TRANSACTIONQUERYKEY['transaction.type']] = bfchainCore.transactionHelper.getTransactionType(type as any)
        if (senderId) query[TRANSACTIONQUERYKEY['transaction.senderId']] = senderId
        if (recipientId)
            query['$or'] = [
                { [TRANSACTIONQUERYKEY['transaction.recipientId']]: recipientId },
                { [TRANSACTIONQUERYKEY['transaction.range']]: recipientId },
                { [`${TRANSACTIONQUERYKEY['transaction.asset']}.trustAsset.trustees`]: recipientId },
            ]
        // const cursor = await connect.collection('trs').find(query, {
        //     projection: {
        //         _id: 0,
        //         'transaction.signature': 1,
        //         'transaction.senderId': 1,
        //         'transaction.recipientId': 1,
        //         height: 1,
        //         'transaction.type': 1,
        //         transactionAssetChanges: 1,
        //         'transaction.asset': 1,
        //     },
        // })
        // .toArray()

        const trsHelper = new TrsHelper(connect, bfchainCore)
        const trsArray = await trsHelper.find(query, {
            projection: {
                _id: 0,
                [TRANSACTIONQUERYKEY['transaction.signature']]: 1,
                [TRANSACTIONQUERYKEY['transaction.senderId']]: 1,
                [TRANSACTIONQUERYKEY['transaction.recipientId']]: 1,
                [TRANSACTIONINBLOCKKEYS.height]: 1,
                [TRANSACTIONQUERYKEY['transaction.type']]: 1,
                [TRANSACTIONINBLOCKKEYS.transactionAssetChanges]: 1,
                [TRANSACTIONQUERYKEY['transaction.asset']]: 1,
            },
        })
        const results = []
        for (const tr of trsArray) {
            const { transactionAssetChanges, transaction, height } = tr
            const type = bfchainCore.transactionHelper.parseType(transaction.type).baseType
            const result: AnalyzeQueryTransactionReturnData = {
                signature: transaction.signature,
                senderBalance: null,
                recipientBalance: null,
                height,
                type,
                senderId: transaction.senderId,
                recipientId: transaction.recipientId,
                changeAssets: {},
            }
            for (let balanceInfo of transactionAssetChanges) {
                if (balanceInfo.accountType === 0) result.senderBalance = balanceInfo.assetBalance
                else if (balanceInfo.accountType === 1) result.recipientBalance = balanceInfo.assetBalance
            }
            result.changeAssets = this._calcAssetChangeByAssetAndType(transaction.asset, type)
            results.push(result)
        }
        return results
    }

    async analyzeAward(connect: Connection, bfchainCore: BFChainCore, startHeight: number, endHeight: number) {
        const accountInfos: {
            [address: string]: { address: string; voteAward: any; forgeAward: any; addressType: ADDRESS_TYPE; assets: string; myVoteAward?: string }
        } = {}
        const { blockCache, voteCache, trsArray } = await this._generateBlockCacheAndVoteCache(connect, bfchainCore, 1, endHeight)
        for (let i = startHeight; i <= endHeight; i++) {
            const { voteAwards, forgeAwards } = await this._calcVoteAwardAndforgeAward(connect, bfchainCore, i, blockCache, voteCache)
            for (let address in voteAwards) {
                if (!accountInfos[address])
                    accountInfos[address] = { address, voteAward: BigInt(0), forgeAward: BigInt(0), addressType: ADDRESS_TYPE.NORMAL, assets: '0' }
                accountInfos[address]['voteAward'] += voteAwards[address]
            }
            for (let address in forgeAwards) {
                if (!accountInfos[address])
                    accountInfos[address] = { address, voteAward: BigInt(0), forgeAward: BigInt(0), addressType: ADDRESS_TYPE.NORMAL, assets: '0' }
                accountInfos[address]['forgeAward'] += forgeAwards[address]
            }
        }
        const queryStartHeight = startHeight === 1 ? 2 : startHeight
        const trsHelper = new TrsHelper(connect, bfchainCore)
        const delegataTrsArray = await trsHelper.find(
            {
                [TRANSACTIONQUERYKEY['transaction.type']]: bfchainCore.transactionHelper.DELEGATE,
                $or: [{ [TRANSACTIONINBLOCKKEYS.height]: 1 }, { [TRANSACTIONINBLOCKKEYS.height]: { $gte: queryStartHeight, $lte: endHeight } }],
            },
            {
                projection: {
                    _id: 0,
                    [TRANSACTIONQUERYKEY['transaction.senderId']]: 1,
                    [TRANSACTIONINBLOCKKEYS.height]: 1,
                },
            }
        )

        for (let tr of delegataTrsArray) {
            const senderId = tr.transaction.senderId
            const height = tr.height
            if (accountInfos[senderId]) {
                if (height === 1) accountInfos[senderId].addressType = ADDRESS_TYPE.GENESIS_DELEGATE
                else accountInfos[senderId].addressType = ADDRESS_TYPE.NORMAL_DELEGATE
            }
        }
        //获取创世账户
        const gensisBlock = blockCache.get(1)
        const genesisAcoountAddress = gensisBlock.generator
        if (accountInfos[genesisAcoountAddress]) accountInfos[genesisAcoountAddress].addressType = ADDRESS_TYPE.GENESIS_ACCOUNT

        // const addressTrsObject: { [address: string]: any[] } = {}
        // for (let trs of trsArray) {
        //     const senderId = trs.transaction.senderId
        //     if (!addressTrsObject[senderId]) addressTrsObject[senderId] = []
        //     addressTrsObject[senderId].push(trs)
        // }

        //算余额
        const generatorInfos = await this._generateGeneratorInfos(bfchainCore, blockCache)
        const results = []
        for (let address in accountInfos) {
            // const promiseArr = []
            // let myVoteAward = BigInt(0)
            // let myForgeAward = BigInt(0)
            let myVoteAward = await this._calcAddressHistroyVoteAward(bfchainCore, trsArray, generatorInfos, address)
            let myForgeAward = await this._calcAddressHistroyApproximateForgeAward(bfchainCore, blockCache, address)
            // for (let i = 1; i <= endHeight; i++) {
            //     promiseArr.push(this._calcAddressVoteAwardAndForgeAward(connect, bfchainCore, i, blockCache, voteCache, address))
            // }
            // const promiseResults = await Promise.all(promiseArr)
            // for (let { voteAward, forgeAward } of promiseResults) {
            //     myVoteAward += voteAward
            //     myForgeAward += forgeAward
            // }
            let isGenesisAddress = false
            if (genesisAcoountAddress === address) isGenesisAddress = true
            const asset = await this._calcAccountAssets(connect, bfchainCore, address, endHeight, isGenesisAddress, myVoteAward, myForgeAward)
            accountInfos[address].voteAward = accountInfos[address].voteAward.toString()
            accountInfos[address].forgeAward = accountInfos[address].forgeAward.toString()
            accountInfos[address].assets = asset.toString()
            results.push(accountInfos[address])
        }
        return results
    }
}
