import { Injectable } from '@angular/core'
import { Ajax } from '@helpers/ajax'
import { MatSnackBar } from '@angular/material/snack-bar'
import { Router } from '@angular/router'

const serverIp = 'http://localhost:3000'

@Injectable()
export class Api {
  private ajax: Ajax
  ajaxCallback = (res, statusCode) => {
    // 和后端规定的请求处理逻辑
    if (statusCode === 504) {
      this.snackBar.open('请求超时，请稍后重试...', '关闭', { duration: 1000 })
      return Promise.reject(res)
    }
    if (statusCode === 200) {
      return Promise.resolve(res)
    }
    if (statusCode === 401) {
      this.snackBar.open('未登录...', '关闭', { duration: 1000 })
      // this.router.navigate(['login'])
      return Promise.reject(res)
    }
    try {
      this.snackBar.open(res.code, '关闭', { duration: 2000 })
    } catch (e) {
      this.snackBar.open('请求错误，请稍后重试', '关闭', { duration: 1000 })
    }
    return Promise.reject(res)
  }
  constructor(private snackBar: MatSnackBar, private router: Router) {
    this.ajax = new Ajax(this.ajaxCallback)
    this.setServerIp(serverIp)
  }
  setServerIp(serverIp) {
    this.ajax.setServerIp(serverIp)
  }
  login(params: { email: string, password: string }) {
    return this.ajax.post('/login', params)
  }
  changePassword(params: { oldPassword: string, newPassword: string }) {
    return this.ajax.post('/user/changePassword', params)
  }
  resetPassword(params: { email: string, newPassword: string }) {
    return this.ajax.post('/user/resetPassword', params)
  }
  getVerificationCode(params: { email: string }) {
    return this.ajax.get('/verificationCode', params)
  }

  // -----------------------旧接口，放到上面使用，后续删除----------------------------------
  getUserInfo() {
    return this.ajax.get('/userInfo')
  }
  logout() {
    return this.ajax.get('/logout')
  }
  bindingAccount() {
    return this.ajax.post('/user/bindingAccount')
  }
  setConfig() {
    return this.ajax.post('/user/setSystemConfig')
  }
  getConfig() {
    return this.ajax.post('/user/getSystemConfig')
  }
  setSystemKey(params: { systemKey: string, systemKeyNew: string }) {
    return this.ajax.post('/admin/setSystemKey', params)
  }
  getNetType() {
    return this.ajax.get('/getNetType')
  }
  shutDown(params: { password: string }) {
    return this.ajax.post('/shutDown', params)
  }
  cancelShutDown() {
    return this.ajax.get('/cancelShutDown')
  }
  getSystemConfig() {
    return this.ajax.post('/user/getSystemConfig')
  }
  setSystemConfig(params) {
    return this.ajax.post('/user/setSystemConfig', params)
  }
  downloadServiceManage(params) {
    return this.ajax.post('/admin/upload', params)
  }
  queryVersions(params?: { version?: string, versionNumber?: number, height?: number, type?: number, use?: number, os?: string, offset?: number, limit?: number }) {
    return this.ajax.get('/version/query', params)
  }
  putVersions(params: { id:string, description: string, content:string }) {
    return this.ajax.put('/admin/version', params)
  }
  getNodeInfo(params: { ip?: string, offset?: number, limit?: number }) {
    return this.ajax.get('/admin/nodeInfo', params)
  }
  addNodeInfo(params: { ip: string, secrets: string[] }) {
    return this.ajax.post('/admin/nodeInfo', { data: [params] })
  }
  putNodeInfo(params: { ip: string, newInfo:{ secrets: string[], ip: string } }) {
    return this.ajax.put('/admin/nodeInfo', params )
  }
  deleteNodeInfo(params: { ip: string }) {
    return this.ajax.delete('/admin/nodeInfo', params )
  }
  uploadNodeInfo(params) {
    return this.ajax.post('/admin/nodeInfo/upload', params)
  }
  getNodeAdmin(params: { ips: string[] }) {
    return this.ajax.post('/admin/nodeAdmin', params)
  }
  addNodeAdmin(params: { ip: string, addresses: string[] }) {
    return this.ajax.put('/admin/nodeAdmin', { data: [params] })
  }
  uploadNodeAdmin(params) {
    return this.ajax.post('/admin/nodeAdmin/upload', params)
  }
}
