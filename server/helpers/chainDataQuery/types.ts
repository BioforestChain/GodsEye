/**账户状态 */
export enum ACCOUNT_STATUS {
    /**
     * NORMAL: 正常账户
     */
    NORMAL = 0x00,
    /**
     * FROZEN: 冻结转入
     */
    FROZEN_IN = 0x01,
    /**
     * FROZEN: 冻结转出
     */
    FROZEN_OUT = 0x10,
    /**
     * FROZEN: 冻结转入和转出
     */
    FROZEN_IN_AND_OUT = 0x11,
}

/**地址类型 */
export enum ADDRESS_TYPE {
    NORMAL = 1,
    GENESIS_DELEGATE = 2,
    NORMAL_DELEGATE = 3,
    GENESIS_ACCOUNT = 4,
}

/**最终权益返回数据 */
export interface AnalyzeAssetsReturnData {
    address: string
    height: number
    assets: string
    totalFee: string
    voteAward: string
    forgeAward: string
    isDelegate: boolean
    accountStatus: ACCOUNT_STATUS
}

/**奖励明细返回数据 */
export interface AnalyzeAwardDetailReturnData {
    address: string
    height: number
    voteAward: string
    forgeAward: string
}

/**掉块返回数据 */
export interface AnalyzeDropBlockReturnData {
    dropCount: number
    height: number
}

/**查询交易简易信息返回数据 */
export interface AnalyzeQueryTransactionReturnData {
    signature: string
    senderBalance: null | string
    recipientBalance: null | string
    height: number
    type: import('@bfchain/core').TRANSACTION_TYPES_BASE
    senderId: string
    recipientId: string | undefined
    changeAssets: { [key: string]: string }
}

/**轮次奖励返回数据 */
export interface AnalyzeAwardReturnData {
    address: string
    voteAward: string
    forgeAward: string
    addressType: ADDRESS_TYPE
    assets: string
    myVoteAward?: string | undefined
}

/**分析数据返回类型 */
export type AnalyzeChainDateReturnDate =
    | AnalyzeAssetsReturnData
    | AnalyzeAwardDetailReturnData
    | AnalyzeDropBlockReturnData
    | AnalyzeQueryTransactionReturnData
    | AnalyzeAwardReturnData

/**分页查询数据 */
export interface AnalyzeChainDataPagingReturnData {
    results: AnalyzeChainDateReturnDate[]
    count: number
    id: string
}
