import { Component, OnInit, ViewChild } from '@angular/core'

import './nodes-account-detail.scss'
import { Api } from '@app/app.api'
import { ActivatedRoute, Router } from '@angular/router'
import { SnackBar } from '@helpers/snackbar'

@Component({
  selector: 'nodes-account-detail',
  templateUrl: 'nodes-account-detail.html',
})
export class NodesAccountDetail implements OnInit {
  userInfo
  constructor(private api: Api, private snackBar: SnackBar, private router: Router, private route: ActivatedRoute) {
  }
  ngOnInit() {
    try {
      this.userInfo = JSON.parse(this.route.snapshot.paramMap.get('detail'))
    } catch(e) {
      this.snackBar.error('读取账户详情失败')
      this.router.navigate(['nodes', 'account-manage'])
    }
  }
}
