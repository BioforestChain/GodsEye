import { Component, OnInit, ViewChild } from '@angular/core'

import './nodes-account-detail.scss'
import { Api } from '@app/app.api'
import { ActivatedRoute, Router } from '@angular/router'
import { SnackBar } from '@helpers/snackbar'
import { AppService } from '@app/app.service'

@Component({
  selector: 'nodes-account-detail',
  templateUrl: 'nodes-account-detail.html',
})
export class NodesAccountDetail implements OnInit {
  userInfo
  email
  isMe
  constructor(private api: Api, private snackBar: SnackBar, private router: Router, private route: ActivatedRoute, private appService: AppService) {
  }
  async ngOnInit() {
    try {
      this.email = this.route.snapshot.paramMap.get('email')
    } catch(e) {
      this.snackBar.error('读取账户详情失败')
      this.router.navigate(['nodes', 'account-manage'])
    }
    const res = await this.api.getUser({ email: this.email })
    if (res.code === 0) {
      this.userInfo = res.data
      if (this.userInfo.email === this.appService.getUserInfo().email) {
        this.isMe = true
      }
    }
  }
}
