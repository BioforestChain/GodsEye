import { Injectable } from '@angular/core'
import { Ajax, Config } from '@helpers/ajax'
import { SnackBar } from '@helpers/snackbar'
import { APP_VERSION, env, host, USER_ROLE } from '@helpers/constants'
import { NavController } from '@ionic/angular'
import { Router } from '@angular/router'
interface ApiResponse<T> {
  code: number
  data?: T
  message?: string
}
interface ProxiedResponse<T> {
  arg: any
  data: T
  hostname: string
  port: number
  message: string
  success: boolean
}

export interface ApiNodeListItem {
  _id: string
  hostname: string
  port: number
  createdAt: string
  updatedAt: string
  name: string
  password: string
  creator: string
}
export type GetNodeListResponse = ApiResponse<{
  [type: string]: ApiNodeListItem[]
}>

export interface ApiChangePasswordResult {
  successCount: number
  failCount: number
  successInfo: {
    hostname: string
    port: number
    nodeId: string
  }[]
  failInfo: any[]
  message: string
  data: any
  arg: any
}
export type ChangePasswordResponse = ApiResponse<ApiChangePasswordResult>

export enum AuthorizationStatus {
  Success = 0,
  Fail = 1,
}
export interface ApiAuthorizationRecord {
  username: string
  sequenceCode: string
  orderNumber: string
  target: string
  status: AuthorizationStatus
  message: string
  updatedAt: string
  createdAt: string
}
export type GetAuthorizationRecordsResponse = ApiResponse<ApiAuthorizationRecord[]>

export interface ApiSystemStatus {
  systemStatus?: {
    cpusStatus: import('os').CpuInfo[]
    memStatus: {
      freeMem: number
      totalmem: number
    }
    bandwithStatus: {
      total: number
      usage: number
    }
    diskSpace: {
      free: number
      size: number
    }
    machineStatus: number
    deletegateInfo: {
      reward: string
      voteCount: number
      forgerBlocks: number
    }
    miningMachineVersionName: string
    cpuUsage: number
  }
}
export type GetSystemStatusResponse = ApiResponse<ProxiedResponse<ApiSystemStatus>>

type ApiNodeStatAlertItem = { name?: string; hostname: string }
export interface ApiNodeStatAlerts {
  cpu: ApiNodeStatAlertItem[]
  disk: ApiNodeStatAlertItem[]
  memory: ApiNodeStatAlertItem[]
  behindHeight: ApiNodeStatAlertItem[]
}

export type ApiNodeStatAlertDetailType = 'cpu' | 'memory' | 'disk' | 'behindHeight'

export type GetNodeStatAlertsResponse = ApiResponse<ApiNodeStatAlerts>

export type GetNodeStatRewardSummaryResponse = ApiResponse<{ profitTime: number; profit: string }[]>

export type GetNodeStatRewardTotalResponse = ApiResponse<{ profit: string }>

type ApiRealtimeNodeInfoResultEntry = { _id: string; name?: string; hostname: string }
export interface ApiRealtimeNodeInfo {
  result: {
    cpu: ApiRealtimeNodeInfoResultEntry[]
    disk: ApiRealtimeNodeInfoResultEntry[]
    memory: ApiRealtimeNodeInfoResultEntry[]
    behindHeight: ApiRealtimeNodeInfoResultEntry[]
  }
  nodeStatus: {
    nodeId: string
    systemStatus: {
      cpusStatus: import('os').CpuInfo[]
      memStatus: {
        freeMem: number
        totalmem: number
      }
      bandwithStatus: {
        total: number
        usage: number
      }
      diskSpace: {
        free: number
        size: number
      }
      machineStatus: number
      deletegateInfo: {
        reward: string
        voteCount: number
        forgerBlocks: number
      }
      miningMachineVersionName: string
      cpuUsage: number
    }
  }[]
}
export type GetRealtimeNodeInfoResponse = ApiResponse<ApiRealtimeNodeInfo>

export interface ApiNodeStatRewardListItem {
  name: string
  hostname: string
  port: number
  profit: string
}
export interface ApiUpdateServiceVersion {
  successCount: number
  failCount: number
  successInfo: {
    success: boolean
    hostname: string
    port: number
    data: { version: string; needUpgrade: boolean; platform: string }
    message: string
    arg: {
      verifyType: string
      verifyKey: string
    }
  }[]
}

export type GetNodeStatRewardListResponse = ApiResponse<ApiNodeStatRewardListItem[]>

export type GetUpdateServiceVersionResponse = ApiResponse<ApiUpdateServiceVersion>
export interface ApiChainInfo {
  gensisBlock: {
    asset: {
      genesisAsset: {
        chainName: string
        assetType: string
        magic: string
        bnid: 'b' | 'c'
        beginEpochTime: number
        genesisLocationName: string
        genesisAmount: string
        minTransactionFeePerByte: any[]
        maxTransactionSize: number
        maxBlockSize: number
        maxTPSPerBlock: number
        consessusBeforeSyncBlockDiff: number
        maxDelegateTxsPerRound: number
        maxGrabTimesOfGiftAsset: number
        issueAssetMinChainAsset: string
        registerChainMinChainAsset: string
        maxApplyAndConfirmedBlockHeightDiff: number
        blockPerRound: number
        delegates: number
        whetherToAllowDelegateContinusElections: false
        forgeInterval: number
        rewardPercent: any[]
        ports: any[]
        rewardPerBlock: any[]
        accountParticipationWeightRatio: any[]
        blockParticipationWeightRatio: any[]
        averageComputingPower: number
        tpowOfWorkExemptionBlocks: number
        transactionPowOfWorkConfig: any[]
        newDelegates: any[]
        maxBalance: string
        maxTxCount: number
        nextRoundDelegates: any[]
      }
    }
  }
}
export type GetChainInfoResponse = ApiResponse<ApiChainInfo>

export const enum ApiPermissionType {
  /**上帝之眼功能*/
  Function = 1,
  /**节点操作*/
  Node = 2,
  /**数据分析*/
  DataAnalysis = 3,
}
export interface ApiPermissionItem {
  auth: number
  canModify: boolean
  interfaceName: string
  mean: string
  method: string
  path: string
  updatedAt: number
  type: ApiPermissionType
  _id: string
}
export type GetPermissionListResponse = ApiResponse<ApiPermissionItem[]>

// 错误情况下不弹窗的callback
export const silentCallback = (res, statusCode) => {
  if (res.code === 0) {
    return Promise.resolve(res)
  } else {
    return Promise.reject(res)
  }
}

var Connection = Connection || { NONE: 'none' }
const serverIp = env === 'development' ? `//${host}:3000` : ''
@Injectable()
export class Api {
  private ajax: Ajax
  ajaxCallback = (res, statusCode) => {
    // 是否断网
    let offline = false
    if (navigator.connection) {
      offline = navigator.connection.type === Connection.NONE
    } else {
      offline = !navigator.onLine
    }
    if (offline) {
      this.snackBar.error('网络连接失败')
      return Promise.reject(res)
    }
    // 和后端规定的请求处理逻辑
    if (statusCode === 504) {
      this.snackBar.error('api_timeout')
      return Promise.reject(res)
    }
    if (statusCode === 200) {
      return Promise.resolve(res)
    }
    if (statusCode === 401) {
      this.snackBar.error('api_notLogin')
      this.nav.navigateRoot(['server'])
      return Promise.reject(res)
    }
    if (res && res.code) {
      this.snackBar.error(`r_${res.code}`)
      if (res.code === 10131) {
        // 节点被删除
        if (this.router.url !== '/node/list') {
          this.nav.navigateRoot(['node'])
        }
      }
    } else {
      this.snackBar.error('api_error')
    }
    return Promise.reject(res)
  }
  constructor(private snackBar: SnackBar, private nav: NavController, private router: Router) {
    this.ajax = new Ajax(this.ajaxCallback)
    this.setServerIp(serverIp)
  }
  // 代理接口直接访问节点，服务器设置20s的超时
  private proxyNode(params: { hostname: string; data: any; port?: number; apiPath: string }, config?) {
    return this.ajax.post('/node/proxy', params, {}, config)
  }

  setServerIp(serverIp) {
    this.ajax.setServerIp(serverIp)
  }
  getServerIp() {
    return this.ajax.getServerIp()
  }
  setToken(token) {
    this.ajax.setToken(token)
  }
  removeTokenAndServerIp() {
    this.ajax.removeTokenAndServerIp()
  }
  getServerInfo(url: string, config: Config) {
    return this.ajax.get(url, {}, {}, config)
  }
  login(params: { email: string; password: string }) {
    return this.ajax.post('/login', Object.assign({ version: APP_VERSION }, params)).then((res) => {
      if (res.code === 0) {
        const token = res.data.token
        this.setToken(token)
      }
      return res
    })
  }
  logout() {
    return this.ajax.get('/logout').then((res) => {
      if (res.code === 0) {
        this.removeTokenAndServerIp()
      }
      return res
    })
  }
  changePassword(params: {
    oldPassword: string
    newPassword: string
    accounts: { [address: string]: { encryptedSecret: string; encryptedSecondSecret?: string } }
  }) {
    return this.ajax.put('/user/changePassword', params)
  }
  resetPassword(params: { email: string; newPassword: string }) {
    return this.ajax.put('/user/resetPassword', params)
  }
  getVerificationCode(params: { email: string }) {
    return this.ajax.get('/verificationCode', params)
  }
  verificationCode(params: { email: string; code: string }) {
    return this.ajax.put('/verify/verificationCode', params)
  }

  getChainList(params: { limit: number; offset: number }) {
    return this.ajax.get('/chain/list', params)
  }
  // 文件接口: { genesisBlock: File, license: File }
  addChain(params) {
    return this.ajax.post('/chain', params)
  }
  deleteChain(params: { gensisBlockSignature: string }) {
    return this.ajax.delete('/chain', params)
  }
  shutdown(params: { password: string }) {
    return this.ajax.post('/shutDown', params)
  }
  addUser(params: { role: USER_ROLE; email: string; name: string }) {
    return this.ajax.post('/user', params)
  }
  delUser(params: { email: string }) {
    return this.ajax.delete('/user', params)
  }
  batchDeleteUser(params: { emails: string[] }) {
    return this.ajax.delete('/user/batch', params)
  }
  getUser(params: { email: string }) {
    return this.ajax.get('/user', params)
  }
  getUserPermission() {
    return this.ajax.get('/user/permission')
  }
  getUserList() {
    return this.ajax.get('/user/list')
  }
  // 节点相关 -------------------------------------------
  // 批量添加节点
  batchAddNode(params: {
    gensisBlockSignature: string
    bnid: string
    nodes: { name: string; host: string; accounts: { [address: string]: { key: string; secondKey?: string } }; password: string }[]
  }) {
    return this.ajax.post('/node/batch', params)
  }
  // 获取节点列表
  getNodeList(params: { gensisBlockSignature: string; uid?: string }): Promise<GetNodeListResponse> {
    return this.ajax.get('/node/list', params)
  }
  // 批量删除节点
  batchDeleteNode(params: { nodeIds: string[]; gensisBlockSignature: string }) {
    return this.ajax.delete('/node/batch', params)
  }
  // 删除身份
  // deleteNodeIdentity(params: { hostname: string; gensisBlockSignature: string; address: string }) {
  //   return this.ajax.delete('/node/identity', params)
  // }
  // 批量关闭节点
  batchNodeClose(params: { data: { [hostname: string]: string }; gensisBlockSignature: string }) {
    return this.ajax.put('/node/close/batch', params)
  }
  // 批量重启节点
  batchNodeRestart(params: { data: { [hostname: string]: string }; gensisBlockSignature: string }) {
    return this.ajax.post('/node/restart/batch', params)
  }

  // 获取更新服务版本
  getUpdateSericeVersion(params: { data: { [hostname: string]: string }; gensisBlockSignature: string }): Promise<GetUpdateServiceVersionResponse> {
    return this.ajax.post('/node/upgrade/version', params)
  }
  // 批量更新服务版本
  batchUpdateUpgradeService(params: { data: { [hostname: string]: string }; gensisBlockSignature: string }) {
    return this.ajax.post('/node/upgrade/update', params)
  }

  // 批量修改节点密码
  batchNodeChangePassword(params: {
    data: {
      [_id: string]: {
        oldPassword: string
        newPassword: string
        newEncryptedPassword: string
        accounts: { [address: string]: { key: string; secondKey?: string } }
      }
    }
    gensisBlockSignature: string
    onlyLocal?: boolean
  }): Promise<ChangePasswordResponse> {
    // 仅修改上帝之眼，不修改矿机
    if (!params.onlyLocal) params.onlyLocal = false
    return this.ajax.put('/node/changePassword/batch', params)
  }

  // 批量绑定链
  batchBindChain(params: { bindData: { [email: string]: string[] } }) {
    return this.ajax.put('/user/bindChain/batch', params)
  }
  // 批量解绑链
  batchUnbindChain(params: { unbindDatas: { [email: string]: string } }) {
    return this.ajax.put('/user/unbindChain/batch', params)
  }
  // 获取节点详情，需要自己计算时间的那个
  getSystemNodeInfo(params: { hostname: string; gensisBlockSignature: string; port: number; data: { verifyType: string; verifyKey: string } }, config?) {
    return this.proxyNode({ apiPath: 'post/api/system/getSystemNodeInfo', ...params }, config)
  }
  // 获取单个身份详情，通过矿机请求，所有只能获取绑定的
  getSystemDelegateDetail(params: {
    hostname: string
    gensisBlockSignature: string
    port: number
    data: { address: string; verifyType: string; verifyKey: string }
  }) {
    return this.proxyNode({ apiPath: 'post/api/system/getSystemDelegateDetail', ...params })
  }
  // 校验矿机密码
  verifySystemKey(params: {
    hostname: string
    gensisBlockSignature: string
    port: number
    data: { verifyKey?: string; systemKey: string; verifyType?: string }
  }) {
    params.data.verifyKey = params.data.systemKey
    params.data.verifyType = '001'
    return this.proxyNode({ apiPath: 'post/api/system/verifySystemKey', ...params })
  }
  // 配置相关 -------------------------------------
  // 获取上帝之眼保存的配置
  getSystemConfigInfoDetail(
    params: { hostname: string; gensisBlockSignature: string; port?: number; data: { verifyType: string; verifyKey: string } },
    config?: Config
  ) {
    return this.proxyNode({ apiPath: 'post/api/system/getSystemConfigInfoDetail', ...params }, config)
  }
  setSystemConfig(params: { hostnames: string[]; gensisBlockSignature: string; port?: number; config: { [s: string]: any } }) {
    return this.ajax.put('/node/config', params)
  }
  getCustomConfig(params: { gensisBlockSignature: string; name: string }) {
    return this.ajax.get('/chain/customConfig', params)
  }
  setCustomConfig(params: { gensisBlockSignature: string; name: string; config: { [s: string]: any } }) {
    return this.ajax.put('/chain/customConfig', params)
  }
  // 版本管理 --------------------------
  getVersionList(params: { limit: number; offset: number; gensisBlockSignature?: string }) {
    return this.ajax.get('/version/list', params)
  }
  addVersion(params: FormData) {
    return this.ajax.post('/package', params, {}, { timeout: 5 * 60 * 1000 })
  }
  getVersionInfo(params: { os: string; version: string; gensisBlockSignature: string; use: number }) {
    return this.ajax.get('/version', params)
  }
  deleteVersion(params: { id: string }) {
    return this.ajax.delete('/version', params)
  }
  // 数据分析 -----------------------
  daGetChainHeight(params: { gensisBlockSignature: string; localDB: boolean }) {
    return this.ajax.get('/chain/data/analyze/chainHeight', params)
  }
  daGetSourceTransaction(params: { gensisBlockSignature: string; signature: string; localDB: boolean }) {
    return this.ajax.get('/chain/data/analyze/sourceTransaction', params)
  }
  daGet(params: { gensisBlockSignature: string }) {
    return this.ajax.get('/chain/data', params)
  }
  daImport(params: { gensisBlockSignature: string }) {
    return this.ajax.put('/chain/data', params)
  }
  daImportStatus(params: { gensisBlockSignature: string }) {
    return this.ajax.put('/chain/data/status', params)
  }
  // resp:{ code: 0, message: '', data: 2 } ==> data就是状态,IMPORT_STATUS类型
  daAssets(params: { gensisBlockSignature: string; localDB: boolean; address: string; endHeight?: number; offset?: number; limit?: number }) {
    // 只是界面不让输入，但API要求有startHeight
    return this.ajax.get('/chain/data/analyze/assets', { ...params, startHeight: 1 })
  }
  daAwardDetail(params: { gensisBlockSignature: string; localDB: boolean; address: string; endHeight?: number; offset?: number; limit?: number }) {
    // 只是界面不让输入，但API要求有startHeight
    return this.ajax.get('/chain/data/analyze/awardDetail', { ...params, startHeight: 1 })
  }
  daDropBlock(params: { gensisBlockSignature: string; localDB: boolean; startHeight?: number; endHeight?: number; offset?: number; limit?: number }) {
    return this.ajax.get('/chain/data/analyze/dropBlock', params)
  }
  daQueryTransaction(params: { gensisBlockSignature: string; localDB: boolean; startHeight?: number; endHeight?: number; offset?: number; limit?: number }) {
    return this.ajax.get('/chain/data/analyze/queryTransaction', params)
  }
  daAward(params: { gensisBlockSignature: string; localDB: boolean; startRound?: number; endRound?: number; offset?: number; limit?: number }) {
    return this.ajax.get('/chain/data/analyze/award', params)
  }
  // 数据分析导出
  daExport(params: { id: string }) {
    return this.ajax.get('/chain/data/analyze/export', params)
  }
  // 获取版本详情里的图片链接
  getVersionImageUrl(version, os, use, gensisBlockSignature, name) {
    return `${this.getServerIp()}/version/image?version=${version}&os=${os}&use=${use}&gensisBlockSignature=${gensisBlockSignature}&filename=${name}`
  }
  // 设置邮箱
  setMailServer(params: { hostname: string; port: number; username: string; password: string; secure: boolean }) {
    return this.ajax.put('/mail/config', params)
  }
  // 获取邮箱配置
  getMailServer() {
    return this.ajax.get('/mail/config')
  }
  // 修改节点属性
  setNodeProps(params: { name?: string; host?: string; id: string }) {
    return this.ajax.put('/node/props', params)
  }
  // 迭代6，身份和节点分开管理
  // 身份相关 -----------------------------
  // 添加身份，单节点，已废弃
  // addNodeIdentity(params: { hostname: string; gensisBlockSignature: string; accounts: { [address: string]: { key: string; secondKey?: string } } }) {
  //   return this.ajax.post('/node/identity', params)
  // }
  // 获取身份
  getNodeIdentityList(params: { gensisBlockSignature: string; nodeIds?: string[] }) {
    return this.ajax.post('/node/identity/getList', params)
  }
  // 批量添加身份
  batchAddNodeIdentity(params: {
    gensisBlockSignature: string
    identityDatas: { [address: string]: { encryptedSecret: string; encryptedSecondSecret?: string } }
  }) {
    return this.ajax.post('/node/identity/batch', params)
  }
  // 批量删除身份
  batchDeleteNodeIdentity(params: { gensisBlockSignature: string; ids: string[] }) {
    return this.ajax.delete('/node/identity/batch', params)
  }
  batchBindNodeIdentity(params: { nodeIds: string[]; gensisBlockSignature: string }) {
    return this.ajax.put('/node/identity/binding/batch', params)
  }
  // 根据节点获取密钥(获取 key)
  getIdentitySecret(params: { nodeIds: string[]; gensisBlockSignature: string }) {
    return this.ajax.post('/node/identity/getSecret/batch', params)
  }
  // 根据用户获取密钥(获取 encryptedSecret)
  getEncryptedSecrets(): Promise<ApiResponse<{ address: string; encryptedSecret: string; encryptedSecondSecret?: string }[]>> {
    return this.ajax.get('/node/identity/getEncryptedSecrets/batch')
  }
  // 根据用户设置密钥(设置 encryptedSecret)，可以用，用不上
  // getEncryptedSecrets(params: { accounts: { [address: string]: { encryptedSecret: string, encryptedSecondSecret?: string } } }) {
  //   return this.ajax.get('/node/identity/setEncryptedSecrets/batch', params)
  // }
  // 关联节点
  associateIdentity(params: { gensisBlockSignature: string; datas: { [nodeId: string]: { [address: string]: { key: string; secondKey?: string } } } }) {
    return this.ajax.put('/node/identity/associate', params)
  }
  // 解除关联
  dissociatedIdentity(params: { gensisBlockSignature: string; ids: string[] }) {
    return this.ajax.put('/node/identity/dissociated', params)
  }
  // 设置授权用密钥，顺到传个地址，用b开头
  setAuthorizeKey(params: { key: string; address: string }) {
    return this.ajax.put('/authorize/key', params)
  }
  /**
   * 获取授权用密钥
   * @returns 返回公钥
   */
  getAuthorizeKey(): Promise<ApiResponse<string>> {
    return this.ajax.get('/authorize/key')
  }
  // 给序列码授权
  getAuthorize(params: { sequenceCode: string; orderNumber: string }) {
    return this.ajax.put('/authorize', params)
  }
  // 获取授权记录
  getAuthorizationRecords(): Promise<GetAuthorizationRecordsResponse> {
    return this.ajax.get('/authorize/record')
  }
  // 计划任务相关 -----------------------------
  // 添加计划任务 -> 返回groupId:string
  addScheduledTask(params: {
    name: string
    data: { [s: string]: any }
    time: number
    height: number
    nodeIds: string[]
    gensisBlockSignature: string
    type: number
  }) {
    return this.ajax.post('/task', params)
  }
  editScheduledTask(params: {
    name: string
    data: { [s: string]: any }
    time: number
    height: number
    nodeIds: string[]
    gensisBlockSignature: string
    groupId: string
  }) {
    return this.ajax.put('/task', params)
  }
  stopScheduledTask(params: { gensisBlockSignature: string; groupId: string }) {
    return this.ajax.delete('/task', params)
  }
  getScheduledTask(params: { gensisBlockSignature: string; limit?: number; offset?: number }) {
    return this.ajax.get('/task/list', params)
  }
  getScheduledTaskTemple(params: { gensisBlockSignature: string; groupId: string }) {
    return this.ajax.get('/task/temple', params)
  }
  getScheduledTaskRecord(params: { gensisBlockSignature: string; groupId: string; limit?: number; offset?: number }) {
    return this.ajax.get('/task/record', params)
  }
  // 通知管理
  getNoticeConfig() {
    return this.ajax.get('/notice/config')
  }
  setNoticeConfig(params: { emailEnable: boolean; cpu: number; memory: number; disk: number; behindHeight: number; noticeCycle: number }) {
    return this.ajax.put('/notice/config', params)
  }
  // 节点统计相关 --------------------------
  // 获取节点系统状态
  getSystemStatus(
    params: { hostname: string; gensisBlockSignature: string; port: number; data: { verifyType: string; verifyKey: string } },
    config?: Config
  ): Promise<GetSystemStatusResponse> {
    return this.proxyNode({ apiPath: 'post/api/system/systemStatus', ...params }, config)
  }
  // 获取节点预警统计数量（CPU/内存/磁盘...)
  getNodeStatAlerts(params: { gensisBlockSignature: string }, config?: Config): Promise<GetNodeStatAlertsResponse> {
    return this.ajax.get('/problemticNode/info', params, null, config)
  }
  getRealtimeNodeInfo(params: { gensisBlockSignature: string }, config?: Config): Promise<GetRealtimeNodeInfoResponse> {
    return this.ajax.get('/problemticNode/info', params, null, config)
  }
  /**
   * 获取节点收益折线
   * @param params
   */
  getNodeStatRewardSummary(params: { gensisBlockSignature: string; timestamp: number; keyword?: string }): Promise<GetNodeStatRewardSummaryResponse> {
    return this.ajax.get('/profits/list', params)
  }
  /**
   * 获取节点收益详情列表
   * @param params
   */
  getNodeStatRewardList(params: {
    gensisBlockSignature: string
    timestamp: number
    keyword?: string
    offset?: number
    limit?: number
  }): Promise<GetNodeStatRewardListResponse> {
    return this.ajax.get('/profits/node', params)
  }
  /**
   * 获取节点总收益
   */
  getNodeStatRewardTotal(params: { gensisBlockSignature: string }): Promise<GetNodeStatRewardTotalResponse> {
    return this.ajax.get('/profits/total', params)
  }
  /**
   * 获取链信息
   */
  getChainInfo(params: { gensisBlockSignature: string }): Promise<GetChainInfoResponse> {
    return this.ajax.get('/chain', params)
  }
  getPermissions(): Promise<GetPermissionListResponse> {
    return this.ajax.get('/interface/list')
  }
  setPermissions(params: { auths: { interfaceName: string; auth: number }[] }) {
    return this.ajax.post('/interface/set', params)
  }
}
