import { Component, OnInit, ViewChild } from '@angular/core'

import './server-account-detail.scss'
import { Api } from '@app/app.api'
import { ActivatedRoute } from '@angular/router'
import { SnackBar } from '@helpers/snackbar'
import { AppService } from '@app/app.service'
import { Confirm } from '@helpers/confirm'
import { ViewWillEnter, LoadingController, NavController } from '@ionic/angular'
import { USER_ROLE } from '@helpers/constants'
import { asyncLoadingGenerator } from '@helpers/decorators'

@Component({
  selector: 'server-account-detail',
  templateUrl: 'server-account-detail.html',
})
export class ServerAccountDetail implements ViewWillEnter {
  userInfo
  email
  isMe = false
  loading = false
  constructor(
    private api: Api,
    private snackBar: SnackBar,
    private nav: NavController,
    private route: ActivatedRoute,
    public appService: AppService,
    private confirm: Confirm,
    private loadingController: LoadingController
  ) {}
  getRole(role: USER_ROLE) {
    switch (role) {
      case USER_ROLE.Developer:
        return 'developer'
      case USER_ROLE.ChainAdmin:
        return 'admin'
      case USER_ROLE.SuperAdmin:
        return 'superAdmin'
      case USER_ROLE.OM:
        return 'om'
      default:
        return 'unknown'
    }
  }
  // get isChainBound() {
  //   return this.userInfo && this.userInfo.bindingGensisBlockSignatures && this.userInfo.bindingGensisBlockSignatures.length > 0
  // }
  get canManageChain() {
    if (!this.userInfo) {
      return false
    }
    if (this.userInfo.role === USER_ROLE.Developer) {
      return false
    }
    if (this.isMe) {
      return false
    }
    if (this.appService.userIsSuperAdmin) {
      return true
    }
  }
  displayMagics(user) {
    if (!user) {
      return undefined
    }
    if (!user.magics || user.magics.length === 0) {
      return undefined
    }
    return user.magics.map((x) => {
      const n = x.substring(x.indexOf('_') + 1, x.lastIndexOf('_'))
      const m = x.substring(x.lastIndexOf('_') + 1)
      return `${n} - ${m}`
    })
  }
  // get magic() {
  //   if (!this.userInfo) {
  //     return undefined
  //   }
  //   if (!this.userInfo.bindingGensisBlockSignatures) {
  //     return undefined
  //   }
  //   if (this.userInfo.bindingGensisBlockSignatures.length === 0) {
  //     return undefined
  //   }
  //   return this.userInfo.bindingGensisBlockSignatures[0]
  // }
  ionViewWillEnter() {
    this.email = this.route.snapshot.paramMap.get('email')
    this.reloadUserDetail()
  }
  async reloadUserDetail() {
    this.loading = true
    const res = await this.api.getUser({ email: this.email })
    this.loading = false
    if (res.code === 0) {
      this.userInfo = res.data
      const remoteUid = this.userInfo.uid
      const localUid = this.appService.getUserInfo().uid
      this.isMe = localUid === remoteUid
    } else {
      this.snackBar.error(`r_${res.code}`)
      // 开发者登录直接就到这个界面了，如果直接后退就到登录了。
      if (!this.appService.userIsDeveloper) {
        this.nav.back()
      }
    }
  }
  handleBindMagic() {
    this.nav.navigateForward(['server', 'account-chain-bind', this.userInfo.email, 'detail'])
  }
  gotoModifyPassword() {
    this.nav.navigateForward(['server', 'login-reset', 'null'])
  }
  deleteUser() {
    if (!this.userInfo) {
      return
    }
    const sub = this.confirm
      .open({
        type: 'regular',
        content: 'a_confirmUserDelete',
        btn1: 'cancel',
        btn2: 'confirm',
        // highlight
      })
      .afterClosed()
      .subscribe(async (status) => {
        sub.unsubscribe()
        if (status) {
          // 判断是否绑定链
          if (this.userInfo.bindingGensisBlockSignatures.length > 0) {
            const sub2 = this.confirm
              .open({
                type: 'regular',
                content: '该管理员已绑定链，确定删除吗？',
                btn1: 'cancel',
                btn2: 'confirm',
                // highlight
              })
              .afterClosed()
              .subscribe(async (status) => {
                sub2.unsubscribe()
                if (status) {
                  this.loading = true
                  const res = await this.api.delUser({ email: this.email })
                  this.loading = false
                  if (res.code === 0) {
                    this.snackBar.success(`a_deleteUserSuccess`)
                    this.nav.back()
                  } else {
                    this.snackBar.error(`r_${res.code}`)
                  }
                }
              })
          } else {
            this.loading = true
            const res = await this.api.delUser({ email: this.email })
            this.loading = false
            if (res.code === 0) {
              this.snackBar.success(`a_deleteUserSuccess`)
              this.nav.back()
            } else {
              this.snackBar.error(`r_${res.code}`)
            }
          }
        }
      })
  }
  logout() {
    const sub = this.confirm
      .open({
        type: 'regular',
        title: 'logoutServer',
        content: 'logoutServerConfirm',
        btn1: 'cancel',
        btn2: 'confirm',
      })
      .afterClosed()
      .subscribe(async (res) => {
        sub.unsubscribe()
        if (res) {
          this.api.logout()
          this.nav.navigateRoot(['server'])
        }
      })
  }
}
