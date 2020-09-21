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

/**最终权益返回数据 */
export type AnalyzeAssetsReturnData = {
    address: string
    height: number
    assets: string
    totalFee: string
    voteAward: string
    forgeAward: string
    isDelegate: boolean
    accountStatus: ACCOUNT_STATUS
}
