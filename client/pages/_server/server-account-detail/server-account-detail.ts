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
  managingAccountMagic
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
      case USER_ROLE.NodeAdmin:
        return 'nodeAdmin'
      case USER_ROLE.ChainAdmin:
        return 'admin'
      case USER_ROLE.SuperAdmin:
        return 'superAdmin'
      default:
        return 'unknown'
    }
  }
  get isChainBound() {
    if (this.userInfo && this.userInfo.bindingGensisBlockSignatures) {
      return this.userInfo.bindingGensisBlockSignatures.includes(this.managingAccountMagic)
    }
    return false
  }
  displayMagics(user) {
    
    if (!user) {
      return undefined
    }
    if (!user.magics || user.magics.length === 0) {
      return undefined
    }
    return user.magics.map(x => {
      return x.substring(x.lastIndexOf('_') + 1)
    })
  }
  get magic() {
    if (!this.userInfo) {
      return undefined
    }
    if (!this.userInfo.bindingGensisBlockSignatures) {
      return undefined
    }
    if (this.userInfo.bindingGensisBlockSignatures.length === 0) {
      return undefined
    }
    return this.userInfo.bindingGensisBlockSignatures[0]
  }
  @asyncLoadingGenerator()
  async ionViewWillEnter() {
    try {
      this.email = this.route.snapshot.paramMap.get('email')
      const res = await this.api.getUser({ email: this.appService.getUserInfo().email })
      const magics = res.data.bindingGensisBlockSignatures
      if (magics && magics.length > 0) {
        this.managingAccountMagic = magics[0]
      }
    } catch (e) {
      this.snackBar.error('a_failedReadDetail')
      this.nav.navigateBack(['server', 'account-manage'])
    }
    this.reloadUserDetail()
  }
  @asyncLoadingGenerator()
  async reloadUserDetail() {
    const res = await this.api.getUser({ email: this.email })
    if (res.code === 0) {
      this.userInfo = res.data
      if (this.userInfo.uid === this.appService.getUserInfo().uid) {
        this.isMe = true
      }
    } else {
      this.snackBar.error(`r_${res.code}`)
      this.nav.navigateBack(['server', 'account-manage'])
    }
  }
  @asyncLoadingGenerator()
  async doUnbindMagic() {
    const unbindDatas = {}
    unbindDatas[this.userInfo.email] = this.magic
    const res = await this.api.batchUnbindChain({ unbindDatas })
    if (res.code === 0) {
      this.snackBar.success('解绑成功')
      this.reloadUserDetail()
    } else {
      this.snackBar.error(`r_${res.code}`)
    }
  }
  @asyncLoadingGenerator()
  async doUnassociateMagic() {
    const unbindDatas = {}
    unbindDatas[this.userInfo.email] = this.managingAccountMagic
    const res = await this.api.batchUnbindChain({ unbindDatas })
    if (res.code === 0) {
      this.snackBar.success('解绑成功')
      this.reloadUserDetail()
    } else {
      this.snackBar.error(`r_${res.code}`)
    }
  }
  handleBindMagic() {
    this.nav.navigateForward(['server', 'account-chain-bind', this.userInfo.email])
  }
  deleteUser() {
    const sub = this.confirm
      .open({
        type: 'regular',
        content: 'a_confirmUserDelete',
        btn1: 'cancel',
        btn2: 'confirm',
        // highlight
      })
      .afterClosed()
      .subscribe(async status => {
        sub.unsubscribe()
        if (status) {
          const res = await this.api.delUser({ email: this.email })
          if (res.code === 0) {
            this.snackBar.success(`a_deleteUserSuccess`)
            this.nav.navigateBack(['server', 'account-manage'])
          } else {
            this.snackBar.error(`r_${res.code}`)
          }
        }
      })
  }
}
