import { Component, OnInit, ViewChild } from '@angular/core'

import './nodes-account-detail.scss'
import { Api } from '@app/app.api'
import { ActivatedRoute, Router } from '@angular/router'
import { SnackBar } from '@helpers/snackbar'
import { AppService } from '@app/app.service'
import { Confirm } from '@helpers/confirm'
import { ViewWillEnter } from '@ionic/angular'

@Component({
  selector: 'nodes-account-detail',
  templateUrl: 'nodes-account-detail.html',
})
export class NodesAccountDetail implements ViewWillEnter {
  userInfo
  email
  isMe
  constructor(private api: Api, private snackBar: SnackBar, private router: Router, private route: ActivatedRoute, private appService: AppService, private confirm: Confirm) {
  }
  async ionViewWillEnter() {
    try {
      this.email = this.route.snapshot.paramMap.get('email')
    } catch(e) {
      this.snackBar.error('account.failedReadDetail')
      this.router.navigate(['nodes', 'account-manage'])
    }
    const res = await this.api.getUser({ email: this.email })
    if (res.code === 0) {
      this.userInfo = res.data
      if (this.userInfo.email === this.appService.getUserInfo().email) {
        this.isMe = true
      }
    } else {
      this.snackBar.error(`Res${res.code}`)
      this.router.navigate(['nodes', 'account-manage'])
    }
  }
  deleteUser() {
    const d = this.confirm.open({
      style: 'regular',
      regularConfig: {
        title: 'account.confirmUserDelete',
        actions: [
          { text: 'cancel', action: () => {} },
          {
            text: 'confirm',
            highlight: true,
            action: async () => {
              d.close()
              const res = await this.api.delUser({ email: this.email })
              if (res.code === 0) {
                this.snackBar.success(`account.deleteUserSuccess`)
                this.router.navigate(['nodes', 'account-manage'])
              } else {
                this.snackBar.error(`Res${res.code}`)
              }
            },
          },
        ],
      },
    })
  }
}
