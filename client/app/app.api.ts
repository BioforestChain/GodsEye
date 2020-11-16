import { Injectable } from '@angular/core'
import { Ajax, Config } from '@helpers/ajax'
import { SnackBar } from '@helpers/snackbar'
import { env, host, USER_ROLE } from '@helpers/constants'
import { NavController } from '@ionic/angular'
import { Router } from '@angular/router'
import { GetNodeListResponse } from 'types/api'

var Connection = Connection || {NONE:'none'}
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
    return this.ajax.post('/login', params).then(res => {
      if (res.code === 0) {
        const token = res.data.token
        this.setToken(token)
      }
      return res
    })
  }
  logout() {
    return this.ajax.get('/logout').then(res => {
      if (res.code === 0) {
        this.removeTokenAndServerIp()
      }
      return res
    })
  }
  changePassword(params: { oldPassword: string; newPassword: string, accounts: { [address: string]: { encryptedSecret: string; encryptedSecondSecret?: string } } }) {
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
  getUserList() {
    return this.ajax.get('/user/list')
  }
  // -----------------------_node----------------------------
  batchAddNode(params: {
    gensisBlockSignature: string
    bnid: string
    nodes: { name: string; host: string; accounts: { [address: string]: { key: string; secondKey?: string } }; password: string }[]
  }) {
    return this.ajax.post('/node/batch', params)
  }
  getNodeList(params: { gensisBlockSignature: string; uid?: string }): Promise<GetNodeListResponse> {
    return this.ajax.get('/node/list', params)
  }
  batchDeleteNode(params: { hostnames: string[]; gensisBlockSignature: string }) {
    return this.ajax.delete('/node/batch', params)
  }
  addNodeIdentity(params: { hostname: string; gensisBlockSignature: string; accounts: { [address: string]: { key: string; secondKey?: string } } }) {
    return this.ajax.post('/node/identity', params)
  }
  getNodeIdentity(params: { hostname: string; gensisBlockSignature: string }) {
    return this.ajax.get('/node/identity/list', params)
  }
  batchAddNodeIdentity(params: { gensisBlockSignature: string; identityDatas: { [s: string]: { [s: string]: string } } }) {
    return this.ajax.post('/node/identity/batch', params)
  }
  batchBindNodeIdentity(params: { hostnames: string[]; gensisBlockSignature: string }) {
    return this.ajax.put('/node/identity/binding/batch', params)
  }
  getIdentitySecret(params: { hostnames: string[]; gensisBlockSignature: string }) {
    return this.ajax.post('/node/identity/getSecret/batch', params)
  }
  deleteNodeIdentity(params: { hostname: string; gensisBlockSignature: string; address: string }) {
    return this.ajax.delete('/node/identity', params)
  }
  batchDeleteNodeIdentity(params: { hostname: string; gensisBlockSignature: string; addresses: string[] }) {
    return this.ajax.delete('/node/identity/batch', params)
  }
  batchNodeClose(params: { data: { [hostname: string]: string }; gensisBlockSignature: string }) {
    return this.ajax.put('/node/close/batch', params)
  }
  batchNodeChangePassword(params: {
    data: {
      [hostname: string]: {
        oldPassword: string
        newPassword: string
        newEncryptedPassword: string
        accounts: { [address: string]: { key: string; secondKey?: string } }
      }
    }
    gensisBlockSignature: string
    onlyLocal?: boolean
  }) {
    // 仅修改上帝之眼，不修改矿机
    if (!params.onlyLocal) params.onlyLocal = false
    return this.ajax.put('/node/changePassword/batch', params)
  }
  private proxyNode(params: { hostname: string; data: any; port?: number; apiPath: string }, config?) {
    return this.ajax.post('/node/proxy', params, {}, config)
  }

  batchBindChain(params: { bindData: { [email: string]: string[] } }) {
    return this.ajax.put('/user/bindChain/batch', params)
  }
  batchUnbindChain(params: { unbindDatas: { [email: string]: string } }) {
    return this.ajax.put('/user/unbindChain/batch', params)
  }
  // {
  //   balance: string,
  //   reward: string,
  //   forgerBlocks: number,
  //   address: string,
  //   username?: string,
  // }
  getSystemNodeInfo(params: { hostname: string; gensisBlockSignature: string; port: number; data: { verifyType: string; verifyKey: string } }, config?) {
    return this.proxyNode({ apiPath: 'post/api/system/getSystemNodeInfo', ...params }, config)
  }
  getSystemDelegateDetail(params: {
    hostname: string
    gensisBlockSignature: string
    port: number
    data: { address: string; verifyType: string; verifyKey: string }
  }) {
    return this.proxyNode({ apiPath: 'post/api/system/getSystemDelegateDetail', ...params })
  }
  getSystemConfigInfoDetail(params: { hostname: string; gensisBlockSignature: string; port?: number; data: { verifyType: string; verifyKey: string } }) {
    return this.proxyNode({ apiPath: 'post/api/system/getSystemConfigInfoDetail', ...params })
  }
  verifySystemKey(params: { hostname: string; gensisBlockSignature: string; port: number; data: { systemKey: string } }) {
    return this.proxyNode({ apiPath: 'post/api/system/verifySystemKey', ...params })
  }
  setSystemConfig(params: { hostname: string; gensisBlockSignature: string; port?: number; data: { verifyType: string; verifyKey: string; config: any } }) {
    return this.proxyNode({ apiPath: 'post/api/system/setSystemConfig', ...params })
  }
  getCustomConfig(params: { gensisBlockSignature: string; name: string }) {
    return this.ajax.get('/chain/customConfig', params)
  }
  setCustomConfig(params: { gensisBlockSignature: string; name: string; config: { [s: string]: any } }) {
    return this.ajax.put('/chain/customConfig', params)
  }
  getVersionList(params: { limit: number; offset: number; gensisBlockSignature?: string }) {
    return this.ajax.get('/version/list', params)
  }

  addVersion(params: FormData) {
    return this.ajax.post('/package', params)
  }
  getVersionInfo(params: { os: string; version: string; gensisBlockSignature: string; use: number }) {
    return this.ajax.get('/version', params)
  }
  deleteVersion(params: { id: string }) {
    return this.ajax.delete('/version', params)
  }
  // 数据分析
  daGetChainHeight(params: { gensisBlockSignature: string }) {
    return this.ajax.get('/chain/data/analyze/chainHeight', params)
  }
  daGetSourceTransaction(params: { gensisBlockSignature: string; signature: string }) {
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
  daAssets(params: { gensisBlockSignature: string; address: string; startHeight?: number; endHeight?: number; offset?: number; limit?: number }) {
    return this.ajax.get('/chain/data/analyze/assets', params)
  }
  daAwardDetail(params: { gensisBlockSignature: string; address: string; startHeight?: number; endHeight?: number; offset?: number; limit?: number }) {
    return this.ajax.get('/chain/data/analyze/awardDetail', params)
  }
  daDropBlock(params: { gensisBlockSignature: string; startHeight?: number; endHeight?: number; offset?: number; limit?: number }) {
    return this.ajax.get('/chain/data/analyze/dropBlock', params)
  }
  daQueryTransaction(params: { gensisBlockSignature: string; startHeight?: number; endHeight?: number; offset?: number; limit?: number }) {
    return this.ajax.get('/chain/data/analyze/queryTransaction', params)
  }
  daAward(params: { gensisBlockSignature: string; startRound?: number; endRound?: number; offset?: number; limit?: number }) {
    return this.ajax.get('/chain/data/analyze/award', params)
  }
  daExport(params: { id: string }) {
    return this.ajax.get('/chain/data/analyze/export', params)
  }
  // 获取版本详情里的图片链接
  getVersionImageUrl(version, os, gensisBlockSignature, name) {
    return `${this.getServerIp()}/version/image?version=${version}&os=${os}&use=1&gensisBlockSignature=${gensisBlockSignature}&filename=${name}`
  }
  setMailServer(params: { hostname: string; port: number; username: string; password: string; secure: boolean }) {
    return this.ajax.put('/mail/config', params)
  }
  getMailServer() {
    return this.ajax.get('/mail/config')
  }
  setNodeName(params: { name: string; hostname: string; gensisBlockSignature: string }) {
    return this.ajax.put('/node/name', params)
  }
  // 迭代6
  // 根据用户获取密钥(获取 encryptedSecret)
  getEncryptedSecrets(): Promise<{ address: string, encryptedSecret: string, encryptedSecondSecret?: string }[]> {
    return this.ajax.get('/node/identity/getEncryptedSecrets/batch')
  }
}
