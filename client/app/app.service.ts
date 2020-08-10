import { Injectable, OnDestroy, OnInit } from '@angular/core'
import { Api } from './app.api'
import { Router } from '@angular/router'
import { SnackBar } from '@helpers/snackbar'
import { env } from '@helpers/constants'

// //用户身份
// enum ROLE {
//   /**超级管理员 */
//   SUPER_ADMIN = 3,
//   /**管理员 */
//   ADMIN = 1,
//   /**用户 */
//   USER = 0,
// }
//
// //用户状态
// enum USER_STATUS {
//   /**正常 */
//   NORMAL = 0,
//   /**未激活 */
//   UNACTICATED = 1,
// }

export interface UserInfo {
  name: string,
  role: 0 | 1 | 3
  status: 0 | 1,
  email: string
}

@Injectable()
export class AppService {
  // 用户信息，每次都要登录
  private userInfo: UserInfo | null = null
  // 链信息
  private magic: string | null = null

  constructor(private api: Api, private router: Router, private snackBar: SnackBar) {
    if (env === 'development') {
      const info = localStorage.getItem('userInfo')
      if (info) {
        this.userInfo = JSON.parse(info)
      }
      const magic = localStorage.getItem('magic')
      if (info) {
        this.magic = magic
      }
    }
  }

  getUserInfo() {
    if (!this.userInfo) {
      this.snackBar.error('tip_invalidLogin')
      this.router.navigate(['login'])
    } else {
      return this.userInfo
    }
  }
  setUserInfo(info) {
    if (env === 'development') {
      localStorage.setItem('userInfo', JSON.stringify(info))
    }
    this.userInfo = info
  }
  removeUserInfo() {
    this.userInfo = null
  }

  getMagic() {
    if (!this.userInfo) {
      this.snackBar.error('tip_invalidMagic')
      this.router.navigate(['chain'])
    } else {
      return this.magic
    }
  }
  setMagic(magic) {
    if (env === 'development') {
      localStorage.setItem('magic', magic)
    }
    this.magic = magic
  }
  removeMagic() {
    this.magic = null
  }
}
