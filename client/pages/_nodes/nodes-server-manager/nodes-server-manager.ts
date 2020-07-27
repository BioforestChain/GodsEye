import { Component, OnInit } from '@angular/core'

import './nodes-server-manager.scss'
import { Api } from '@app/app.api'
import { Router } from '@angular/router'
import { SnackBar } from '@helpers/snackbar'

@Component({
  selector: 'nodes-server-manager',
  templateUrl: 'nodes-server-manager.html',
})
export class NodesServerManager implements OnInit {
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
  handleShutdownServer(){
    this.router.navigate(['server-shutdown'])
  }
}
