import { Component, OnInit } from '@angular/core'

import './nodes-server-manage.scss'
import { Api } from '@app/app.api'
import { Router } from '@angular/router'
import { SnackBar } from '@helpers/snackbar'
import { SelectedServer, ServerService } from '@app/server.service'
import { ViewWillEnter } from '@ionic/angular'

@Component({
  selector: 'nodes-server-manage',
  templateUrl: 'nodes-server-manage.html',
})
export class NodesServerManage implements ViewWillEnter {
  constructor(private api: Api, private snackBar: SnackBar, private router: Router, private serverService: ServerService) {}

  server: SelectedServer
  ionViewWillEnter() {
    this.serverService.getCurrentServer().then(s => {
      this.server = s
      if (!this.server) {
        this.router.navigate(['server', 'list'])
      }
    })
  }
  formatServerIp(s: any) {
    let host = `${s.ip}`
    if (s.port) {
      host += `:${s.port}`
    }
    return host
  }
}
