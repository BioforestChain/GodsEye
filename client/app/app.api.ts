import { Injectable } from '@angular/core'
import { Ajax } from '@helpers/ajax'
import { MatSnackBar } from '@angular/material/snack-bar'
import { Router } from '@angular/router'

@Injectable()
export class Api {
  private ajax: Ajax
  ajaxCallback = (res, resolve, reject) => {
    // 和后端规定的请求处理逻辑
    if (res === 'Authentication Error') {
      this.snackBar.open('未登录...', '关闭', { duration: 2000 })
      this.router.navigate(['login'])
      reject(res.error)
      return
    }
    if (res.success && res.data) {
      resolve(res.data)
    } else {
      try {
        this.snackBar.open(res.error.message, '关闭', { duration: 2000 })
      } catch (e) {
        this.snackBar.open('请求错误，请稍后重试', '关闭', { duration: 2000 })
      }
      reject(res.error)
    }
  }
  constructor(private snackBar: MatSnackBar, private router: Router) {
    this.ajax = new Ajax(this.ajaxCallback)
  }
  getUserInfo() {
    return this.ajax.get('/api/getUserInfo')
  }
  login(params: { username: string, password: string } ) {
    return this.ajax.post('/api/getUserInfo', params)
  }
}
