import { Injectable } from '@angular/core'
import { Ajax } from '@helpers/ajax'
import { MatSnackBar } from '@angular/material/snack-bar'
import { Router } from '@angular/router'

@Injectable()
export class Api {

  private ajax: Ajax
  ajaxCallback = (res, resolve, reject) => {
    // 和后端规定的请求处理逻辑
    if (res === 'timeout') {
      this.snackBar.open('请求超时，请稍后重试...', '关闭', { duration: 2000 })
      reject(res)
      return
    }
    if (res.code === 200) {
      resolve(res.data)
      return
    }
    if (res.code === 401) {
      this.snackBar.open('未登录...', '关闭', { duration: 2000 })
      this.router.navigate(['login'])
      reject(res.error)
      return
    }
    try {
      this.snackBar.open(res.message, '关闭', { duration: 2000 })
    } catch (e) {
      this.snackBar.open('请求错误，请稍后重试', '关闭', { duration: 2000 })
    }
    reject(res.error)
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
}
