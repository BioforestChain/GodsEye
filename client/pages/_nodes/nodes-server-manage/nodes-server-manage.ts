import { Component, OnInit } from '@angular/core'

import './nodes-server-manage.scss'
import { Api } from '@app/app.api'
import { Router } from '@angular/router'
import { SnackBar } from '@helpers/snackbar'

@Component({
  selector: 'nodes-server-manage',
  templateUrl: 'nodes-server-manage.html',
})
export class NodesServerManage implements OnInit {
  constructor(private api: Api, private snackBar: SnackBar, private router: Router) {}

  server = { ip: '1.1.1.1', name: '服务器1', port: 1111 }
  ngOnInit() {}
  formatServerIp(s: any) {
    let host = `${s.ip}`
    if (s.port) {
      host += `:${s.port}`
    }
    return host
  }
}
