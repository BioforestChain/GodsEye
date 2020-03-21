import { Injectable } from '@angular/core'
import { Ajax } from '@helpers/ajax'
import { MatSnackBar } from '@angular/material/snack-bar'

@Injectable()
export class Api {
  private ajax: Ajax
  ajaxCallback = (res, resolve, reject) => {
    // 和后端规定的请求处理逻辑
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
  constructor(private snackBar: MatSnackBar) {
    this.ajax = new Ajax(this.ajaxCallback)
  }
  getUserInfo() {
    return this.ajax.get('/api/getUserInfo')
  }
}
