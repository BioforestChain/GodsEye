/**
 * 版本用途
 */
export enum VERSION_USE {
    BFCHAIN = 1, //节点程序
    UPGRADE = 2, //升级程序
}
/**
 * 版本用途
 */
export enum VERSION_TYPE {
    NORMAL = 1, //普通更新
    FORCE = 2, //强制更新
}

/**
 * 用户身份
 */
export enum AUTHORITY {
    ADMIN = "admin",
    USER = "user",
}

/**
 * bcf网络类型
 */
export enum BCF_NET_TYPE {
    MAIN = "mainnet",
    TEST = "testnet",
}
