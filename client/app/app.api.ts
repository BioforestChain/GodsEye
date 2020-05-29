import { Injectable } from '@angular/core'
import { Ajax } from '@helpers/ajax'
import { MatSnackBar } from '@angular/material/snack-bar'
import { Router } from '@angular/router'

@Injectable()
export class Api {

  private ajax: Ajax
  ajaxCallback = (res) => {
    // 和后端规定的请求处理逻辑
    if (res === 'timeout') {
      this.snackBar.open('请求超时，请稍后重试...', '关闭', { duration: 2000 })
      return Promise.reject(res)
    }
    if (res.code === 200) {
      return Promise.resolve(res.data)
    }
    if (res.code === 401) {
      this.snackBar.open('未登录...', '关闭', { duration: 2000 })
      this.router.navigate(['login'])
      return Promise.reject(res.error)
    }
    try {
      this.snackBar.open(res.message, '关闭', { duration: 2000 })
    } catch (e) {
      this.snackBar.open('请求错误，请稍后重试', '关闭', { duration: 2000 })
    }
    return Promise.reject(res.error)
  }
  constructor(private snackBar: MatSnackBar, private router: Router) {
    this.ajax = new Ajax(this.ajaxCallback)
  }
  getUserInfo() {
    return this.ajax.get('api/userInfo')
  }
  login(params: { username: string, password: string }) {
    return this.ajax.post('/api/login', params)
  }
  logout() {
    return this.ajax.get('/api/logout')
  }
  bindingAccount() {
    return this.ajax.post('/api/user/bindingAccount')
  }
  setConfig() {
    return this.ajax.post('/api/user/setSystemConfig')
  }
  getConfig() {
    return this.ajax.post('/api/user/getSystemConfig')
  }
  setSystemKey(params: { systemKey: string, systemKeyNew: string }) {
    return this.ajax.post('api/admin/setSystemKey', params)
  }
  getNetType() {
    return this.ajax.get('api/getNetType')
  }
  shutDown(params: { password: string }) {
    return this.ajax.post('api/shutDown', params)
  }
  cancelShutDown() {
    return this.ajax.get('api/cancelShutDown')
  }
  getSystemConfig() {
    return this.ajax.post('/api/user/getSystemConfig')
  }
  setSystemConfig(params) {
    return this.ajax.post('/api/user/setSystemConfig', params)
  }
  downloadServiceManage(params) {
    return this.ajax.post('/api/admin/upload', params)
  }
  queryVersions(params?: { version?: string, versionNumber?: number, height?: number, type?: number, use?: number, os?: string, offset?: number, limit?: number }) {
    return this.ajax.get('/api/version/query', params)
  }
  putVersions(params: { id:string, description: string, content:string }) {
    return this.ajax.put('/api/admin/version', params)
  }
  getNodeInfo(params: { ip?: string, offset?: number, limit?: number }) {
    return this.ajax.get('/api/admin/nodeInfo', params)
  }
  addNodeInfo(params: { ip: string, secrets: string[] }) {
    return this.ajax.post('/api/admin/nodeInfo', { data: [params] })
  }
  putNodeInfo(params: { ip: string, newInfo:{ secrets: string[], ip: string } }) {
    return this.ajax.put('/api/admin/nodeInfo', params )
  }
  deleteNodeInfo(params: { ip: string }) {
    return this.ajax.delete('/api/admin/nodeInfo', params )
  }
  uploadNodeInfo(params) {
    return this.ajax.post('/api/admin/nodeInfo/upload', params)
  }
  getNodeAdmin(params: { ips: string[] }) {
    return this.ajax.post('/api/admin/nodeAdmin', params)
  }
  addNodeAdmin(params: { ip: string, addresses: string[] }) {
    return this.ajax.put('/api/admin/nodeAdmin', { data: [params] })
  }
  uploadNodeAdmin(params) {
    return this.ajax.post('/api/admin/nodeAdmin/upload', params)
  }
}
