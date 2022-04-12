export const APP_VERSION = 'v1.1.0'
// @ts-ignore
import { isMobile } from '@helpers/utils'
// @ts-ignore
export const env = ENV
// @ts-ignore
export const testData: any = TEST_DATA
console.log(testData)
export const fetchUrl = ''
// @ts-ignore
export const port = PORT
// @ts-ignore
export const host = HOST

// 动画执行时间
export const AnimationDuration = '175ms'
// // 1代表普通更新,2代表强制更新
// export const typeList = [
//   { value: 1, name: '普通更新' },
//   { value: 2, name: '强制更新' }
// ]
// export const  useList = [
//   { value: 1, name: 'bcf的更新包' },
//   { value: 2, name: '升级程序的更新包' }
// ]
// // win32 or darwin or linux
// export const osList = [
//   { value: 'win32', name: 'win32' },
//   { value: 'darwin', name: 'darwin' },
//   { value: 'linux', name: 'linux' }
// ]

export enum USER_ROLE {
  //运维
  OM = 8,
  // 开发者
  Developer = 4,
  // 链管理员
  ChainAdmin = 2,
  // 超级管理员
  SuperAdmin = 1,
  // 任何人（注意，不是所有人）
  Anyone = 0,
}

//用户身份
// export enum ROLE {
//   /**超级管理员 */
//   SUPER_ADMIN = 13,
//   /**管理员 */
//   ADMIN = 5,
//   /**用户 */
//   USER = 2,
// }

//用户状态
export enum USER_STATUS {
  /**正常 */
  NORMAL = 0,
  /**未激活 */
  UNACTICATED = 1,
}

//節點列表類型
export enum NODE_LIST_TYPE {
  /**加载中 */
  ALL = 0,
  /**全部 */
  OPEN = 1,
  /**已關閉 */
  CLOSED = 2,
  /**有身份 */
  IDENTITY = 3,
  /**无身份 */
  NOT_IDENTITY = 4,
  /**未綁定但是有身份 */
  BIND_IDENTITY = 5,
  /**未綁定且沒有身份 */
  NOT_BIND_IDENTITY = 6,

  /**失效 */
  INVALID = 10,
  /**链不匹配 */
  NOT_MATCH = 11,
}

export enum NODE_LIST_TYPE_API {
  /**有身份 */
  HAVE_IDENTITY = 0,
  /**无身份 */
  HAVE_NOT_IDENTITY = 1,
}

//添加節點狀態
export enum ADD_NODE_STATUS {
  /**添加节点绑定身份均成功(至少绑成功一个) */
  ADD_NODE_SUCCESS = 0,
  /**添加节点失败 */
  ADD_NODE_FAIL = 1,
}

/**上传文件最大限制 */
export const FILE_SIZE_LIMIT = 10 * 1024 * 1024

/**上传图片文件最大限制 */
export const IMAGE_FILE_SIZE_LIMIT = 1 * 1024 * 1024

/**交易类型 */
export enum TRANSACTION_TYPES_BASE {
  SIGNATURE = 'BSE-01',
  DELEGATE = 'BSE-02',
  VOTE = 'BSE-03',
  USERNAME = 'BSE-04',
  ACCEPT_VOTE = 'BSE-05',
  REJECT_VOTE = 'BSE-06',
  DAPP = 'WOD-00',
  DAPP_PURCHASING = 'WOD-01',
  ISSUE_SUBCHAIN = 'WOD-02',
  MARK = 'EXT-00',
  ISSUE_ASSET = 'AST-00',
  TRANSFER_ASSET = 'AST-01',
  DESTORY_ASSET = 'AST-02',
  GIFT_ASSET = 'AST-03',
  GRAB_ASSET = 'AST-04',
  TRUST_ASSET = 'AST-05',
  SIGN_FOR_ASSET = 'AST-06',
  EMIGRATE_ASSET = 'AST-07',
  IMMIGRATE_ASSET = 'AST-08',
  TO_EXCHANGE_ASSET = 'AST-09',
  BE_EXCHANGE_ASSET = 'AST-10',
  TO_EXCHANGE_SPECIAL_ASSET = 'AST-11',
  BE_EXCHANGE_SPECIAL_ASSET = 'AST-12',
  LOCATION_NAME = 'LNS-00',
  SET_LNS_RECORD_VALUE = 'LNS-01',
  SET_LNS_MANAGER = 'LNS-02',
  CUSTOM = 'CUS-00',
}

export const TRANSACTION_TYPES = [
  'BSE-01',
  'BSE-02',
  'BSE-03',
  'BSE-04',
  'BSE-05',
  'BSE-06',
  'WOD-00',
  'WOD-01',
  'WOD-02',
  'EXT-00',
  'AST-00',
  'AST-01',
  'AST-02',
  'AST-03',
  'AST-04',
  'AST-05',
  'AST-06',
  'AST-07',
  'AST-08',
  'AST-09',
  'AST-10',
  'AST-11',
  'AST-12',
  'LNS-00',
  'LNS-01',
  'LNS-02',
  'CUS-00',
]
/**
 * 数据导入状态
 */
export enum IMPORT_STATUS {
  NO_IMPORTED_AND_CAN_NOT = 1,
  NO_IMPORTED_AND_CAN = 2,
  IN_THE_IMPORT = 3,
  IMPORTED_AND_CAN_UPDATE = 4,
  IMPORTED_AND_NO_UPDATE = 5,
}

export enum TASK_TYPE {
  /**设置节点配置 */
  SET_NODE_CONFIG,
}

export enum TASK_STATUS {
  /**未执行 */
  NOT_EXECUTED,
  /**执行中 */
  IN_EXECUTION,
  /**结束 */
  FINISH,
}

export const PAGE_SIZE = 20

export const BackEventName = 'ionBackButton'

export const NODE_MANAGE_DEFAULT_CONFIG = {
  startConfig: {
    useCheckPoint: true,
    numberOfReservedCheckPoint: 7,
    peers: [],
    maxChannelNumber: 120,
    generateBlockEnable: true,
    remark: '',
  },
  networkConfig: { grpcEnable: true },
  flowControlConfig: {
    requestLimit: {
      enable: true,
      count: 1000000,
      apiRequestInterface: {},
      time: 1,
    },
    flowRequestLimit: { count: 60, enable: true, time: 1 },
  },
  logConfig: {
    consoleLogLevel: 'error',
    fileLogLevel: 'error',
    fileLogLimit: 100,
    fileLogBackup: 60,
    fileLogDateExpire: true,
    fileLogDaysToKeep: 30,
  },
  transactionConfig: {
    receiveVoteEnable: true,
    minFeePerByte: { numerator: 1, denominator: 153 },
    maxTransactionLimitForVote: 5700000,
    transactionsLimitPerBlock: 128000,
    autoVote: {
      enable: true,
      useConfigFee: false,
      fee: '100',
      priorRecommendedNumber: true,
      maxNumberOfRecommended: 57,
      numberOfRounds: 100,
      productivityPercent: 40,
      forgedBlocksPercent: 30,
      applyTxPercent: 15,
      votePercent: 10,
      newDelegatePercent: 5,
      minBeSelectProductivity: 5,
    },
  },
  noticeConfig: {
    enable: true,
    sendCondition: {
      usageCPU: 90,
      usageDisk: 90,
      usageMemory: 90,
      missedBlocks: 3,
    },
    sendIntervalTime: 1,
  },
  diskMonitorConfig: {
    enable: true,
    clearPath: ['logs', 'backup', 'mongobackup'],
    clearWhenFreeSpaceLowerThan: 10,
    clearWithSuffix: [],
    noClearWithSuffix: [],
    noClearWithLastModifyTimeGreaterThen: 3600,
    checkInterval: 1,
  },
  chainPort: {
    turnserver: 19001,
    system_websocket_port: 19003,
    clusterLock: 19004,
    grpc: 19005,
    update_service_port: 19007,
    service_port: 19009,
    mongodb: 19010,
    comlink_port: 19019,
  },
  coreForProcess: {
    forceUseConfig: true,
    coreNumForDealTransaction: 1,
    coreNumForMemInfo: 1,
    coreNumForUntreatedTrs: 1,
  },
  // serviceConfig: {
  //     serverMarketEnable: true,
  //     userMaxUploadNumber: 5,
  //     uploadTokenExpireTime: 60,
  //     remainTimeToClearUserSessoin: 5,
  // },
}
