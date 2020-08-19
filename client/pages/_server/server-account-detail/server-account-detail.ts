import { Component, OnInit, ViewChild } from '@angular/core'

import './server-account-detail.scss'
import { Api } from '@app/app.api'
import { ActivatedRoute, Router } from '@angular/router'
import { SnackBar } from '@helpers/snackbar'
import { AppService } from '@app/app.service'
import { Confirm } from '@helpers/confirm'
import { ViewWillEnter } from '@ionic/angular'
import { USER_ROLE } from '@helpers/constants'

@Component({
  selector: 'server-account-detail',
  templateUrl: 'server-account-detail.html',
})
export class ServerAccountDetail implements ViewWillEnter {
  userInfo
  email
  isMe
  constructor(private api: Api, private snackBar: SnackBar, private router: Router, private route: ActivatedRoute, private appService: AppService, private confirm: Confirm) {
  }
  getRole(role: USER_ROLE) {
    switch (role) {
      case USER_ROLE.NodeAdmin:
        return 'user'
      case USER_ROLE.ChainAdmin:
        return 'admin'
      case USER_ROLE.SuperAdmin:
        return 'superAdmin'
      default:
        return 'unknown'
    }
  }
  async ionViewWillEnter() {
    try {
      this.email = this.route.snapshot.paramMap.get('email')
    } catch(e) {
      this.snackBar.error('a_failedReadDetail')
      this.router.navigate(['server', 'account-manage'])
    }
    const res = await this.api.getUser({ email: this.email })
    if (res.code === 0) {
      this.userInfo = res.data
      if (this.userInfo.email === this.appService.getUserInfo().email) {
        this.isMe = true
      }
    } else {
      this.snackBar.error(`r_${res.code}`)
      this.router.navigate(['server', 'account-manage'])
    }
  }
  deleteUser() {
    const sub = this.confirm.open({
      type: 'regular',
      content: 'a_confirmUserDelete',
      btn1: 'cancel',
      btn2: 'confirm',
      // highlight
    }).afterClosed().subscribe(async status => {
      sub.unsubscribe()
      if (status) {
        const res = await this.api.delUser({ email: this.email })
        if (res.code === 0) {
          this.snackBar.success(`a_deleteUserSuccess`)
          this.router.navigate(['server', 'account-manage'])
        } else {
          this.snackBar.error(`r_${res.code}`)
        }
      }
    })
  }
}
