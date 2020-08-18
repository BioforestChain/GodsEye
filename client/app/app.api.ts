import { Injectable } from '@angular/core'
import { Ajax , Config } from '@helpers/ajax'
import { Router } from '@angular/router'
import { SnackBar } from '@helpers/snackbar'
import { env, host, port } from '@helpers/constants'
import { UserRole } from './app.service'

const serverIp = env === 'development' ? `//${host}:3000` : ''

@Injectable()
export class Api {
  private ajax: Ajax
  ajaxCallback = (res, statusCode) => {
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
      this.router.navigate(['login'])
      return Promise.reject(res)
    }
    if (res && res.code) {
      this.snackBar.error(`r_${res.code}`)
    } else {
      this.snackBar.error('api_error')
    }
    return Promise.reject(res)
  }
  constructor(private snackBar: SnackBar, private router: Router) {
    this.ajax = new Ajax(this.ajaxCallback)
    this.setServerIp(serverIp)
  }
  setServerIp(serverIp) {
    this.ajax.setServerIp(serverIp)
  }
  setToken(token) {
    this.ajax.setToken(token)
  }
  removeTokenAndServerIp() {
    this.ajax.removeTokenAndServerIp()
  }
  getServerInfo(url: string, config: Config){
    return this.ajax.get(url,{},{},config)
  }
  login(params: { email: string, password: string }) {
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
  changePassword(params: { oldPassword: string, newPassword: string }) {
    return this.ajax.put('/user/changePassword', params)
  }
  resetPassword(params: { email: string, newPassword: string }) {
    return this.ajax.put('/user/resetPassword', params)
  }
  getVerificationCode(params: { email: string }) {
    return this.ajax.get('/verificationCode', params)
  }
  verificationCode(params: { email: string, code: string }) {
    return this.ajax.put('/verify/verificationCode', params)
  }

  getChainList(params: { limit: number, offset: number }) {
    return this.ajax.get('/chain/list', params)
  }
  // 文件接口: { genesisBlock: File, license: File }
  addChain(params) {
    return this.ajax.post('/chain', params)
  }
  deleteChain(params: { magic: string }) {
    return this.ajax.delete('/chain', params)
  }
  shutdown(params: { password: string }) {
    return this.ajax.post('/shutDown', params)
  }
  addUser(params: { role: UserRole, email: string, name: string }) {
    return this.ajax.post('/user', params)
  }
  delUser(params: { email: string }) {
    return this.ajax.delete('/user', params)
  }
  getUser(params: { email: string }) {
    return this.ajax.get('/user', params)
  }
  getUserList() {
    return this.ajax.get('/user/list')
  }
  // -----------------------_node----------------------------
  addNode(params: { name: string, host: string, accounts: { [address:string]: string }, password: string, magic: string, bnid: string }) {
    // const data = {
    //   '0': [1,2,3],
    //   '1': [1,2,3],
    //   '2': [1,2,3],
    // }
    // return Promise.resolve({
    //   code:0,
    //   data
    // })
    return this.ajax.post('/node', params)
  }
  batchAddNode(params: { magic: string, bnid: string, nodes: { name: string, host: string, accounts: { [address:string]: string }, password: string }[] }) {
    // const data = {
    //   '0': [{host:'192.168.1.1',code:0},{host:'192.168.1.2',code:0}],
    //   '1': [{host:'192.168.1.3',code:10},{host:'192.168.1.4',code:30}],
    //   '2': [{host:'192.168.1.5',code:20},{host:'192.168.1.6',code:40}],
    // }
    // return Promise.resolve({
    //   code:0,
    //   data
    // })
    return this.ajax.post('/node/batch', params)
  }
  getNodeList(params: { magic: string }) {
    // const now = new Date()
    // const data = {
    //   '0': [{ hostname: '192.168.0.1', port: 222, createdAt: now, updatedAt: now, delegates: ['111', '222', '333', '444', '555'], name: 'server1' }],
    //   '1': [{ hostname: '192.168.0.2', port: 222, createdAt: now, updatedAt: now, delegates: ['111', '222', '333', '444', '555'], name: 'server2' }],
    //   '2': [{ hostname: '192.168.0.3', port: 222, createdAt: now, updatedAt: now, delegates: ['111', '222', '333', '444', '555'], name: 'server3' }],
    //   '3': [
    //     { hostname: '192.168.0.4', port: 222, createdAt: now, updatedAt: now, delegates: [], name: 'server4' },
    //     { hostname: '192.168.0.5', port: 222, createdAt: now, updatedAt: now, delegates: [] },
    //   ],
    // }
    // return Promise.resolve({
    //   code:0,
    //   data
    // })
    return this.ajax.get('/node/list', params)
  }
  batchDeleteNode(params: { hostnames: string[], magic: string }) {
    return this.ajax.delete('/node/batch', params)
  }
  addNodeIdentity(params: { hostname: string, magic: string, accounts: { [address:string]: string } }) {
    return this.ajax.post('/node/identity', params)
  }
  getNodeIdentity(params: { hostname: string, magic: string }) {
    return this.ajax.get('/node/identity/list', params)
  }
  batchAddNodeIdentity(params: { hostname: string, magic: string, accounts: { [address:string]: string } }) {
    const data = {
      successCount: 1,
      failCount: 3,
      succInfo: [],
      failInfo: { hostname: '192.168.1.1', message: 'error message', code: 0, uuid: 'xxxx-xxxx-xxxxxxxx-xxxx' },
    }
    return Promise.resolve({
      code: 0,
      data,
    })
    return this.ajax.post('/node/identity/batch', params)
  }
  batchBindNodeIdentity(params: { hostnames: string[], magic: string }) {
    // const data = {
    //   successCount: 1,
    //   failCount: 3,
    //   succInfo: [],
    //   failInfo: { hostname: '192.168.1.1', message: 'error message', code: 0, uuid: 'xxxx-xxxx-xxxxxxxx-xxxx' },
    // }
    // return Promise.resolve({
    //   code: 0,
    //   data,
    // })
    return this.ajax.put('/node/identity/binding/batch', params)
  }
  getIdentitySecret(params: { hostname: string, magic: string }) {
    return this.ajax.get('/node/identity/secret/batch', params)
  }
  deleteNodeIdentity(params: { hostname: string, magic: string, address: string }) {
    return this.ajax.delete('/node/identity', params)
  }
  batchNodeClose(params: { hostnames: string[], magic: string }) {
    return this.ajax.put('/node/close/batch', params)
  }
  proxyNode(params: { hostname: string, data: any, port: number, apiPath: string }) {
    return this.ajax.post('/node/proxy', params)
  }
  batchNodeChangePassword(params: { data: { [hostname: string]: { oldPassword: string, newPassword: string, newEncryptedPassword: string, accounts: { [address:string]: string } } }, magic: string }) {
    return this.ajax.put('/node/changePassword/batch', params)
  }
  // -----------------------旧接口，放到上面使用，后续删除----------------------------------
  // getUserInfo() {
  //   return this.ajax.get('/userInfo')
  // }
  //
  // bindingAccount() {
  //   return this.ajax.post('/user/bindingAccount')
  // }
  // setConfig() {
  //   return this.ajax.post('/user/setSystemConfig')
  // }
  // getConfig() {
  //   return this.ajax.post('/user/getSystemConfig')
  // }
  // setSystemKey(params: { systemKey: string, systemKeyNew: string }) {
  //   return this.ajax.post('/admin/setSystemKey', params)
  // }
  // getNetType() {
  //   return this.ajax.get('/getNetType')
  // }
  // cancelShutDown() {
  //   return this.ajax.get('/cancelShutDown')
  // }
  // getSystemConfig() {
  //   return this.ajax.post('/user/getSystemConfig')
  // }
  // setSystemConfig(params) {
  //   return this.ajax.post('/user/setSystemConfig', params)
  // }
  // downloadServiceManage(params) {
  //   return this.ajax.post('/admin/upload', params)
  // }
  // queryVersions(params?: { version?: string, versionNumber?: number, height?: number, type?: number, use?: number, os?: string, offset?: number, limit?: number }) {
  //   return this.ajax.get('/version/query', params)
  // }
  // putVersions(params: { id:string, description: string, content:string }) {
  //   return this.ajax.put('/admin/version', params)
  // }
  // getNodeInfo(params: { ip?: string, offset?: number, limit?: number }) {
  //   return this.ajax.get('/admin/nodeInfo', params)
  // }
  // addNodeInfo(params: { ip: string, secrets: string[] }) {
  //   return this.ajax.post('/admin/nodeInfo', { data: [params] })
  // }
  // putNodeInfo(params: { ip: string, newInfo:{ secrets: string[], ip: string } }) {
  //   return this.ajax.put('/admin/nodeInfo', params )
  // }
  // deleteNodeInfo(params: { ip: string }) {
  //   return this.ajax.delete('/admin/nodeInfo', params )
  // }
  // uploadNodeInfo(params) {
  //   return this.ajax.post('/admin/nodeInfo/upload', params)
  // }
  // getNodeAdmin(params: { ips: string[] }) {
  //   return this.ajax.post('/admin/nodeAdmin', params)
  // }
  // addNodeAdmin(params: { ip: string, addresses: string[] }) {
  //   return this.ajax.put('/admin/nodeAdmin', { data: [params] })
  // }
  // uploadNodeAdmin(params) {
  //   return this.ajax.post('/admin/nodeAdmin/upload', params)
  // }
}
