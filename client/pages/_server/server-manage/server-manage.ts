import { Component } from '@angular/core'

import './server-manage.scss'
import { Api } from '@app/app.api'
import { Router } from '@angular/router'
import { SnackBar } from '@helpers/snackbar'
import { AppService, ServerInfo } from '@app/app.service'

@Component({
  selector: 'server-manage',
  templateUrl: 'server-manage.html',
})
export class ServerManage {
  constructor(private api: Api, private snackBar: SnackBar, private router: Router, private appService: AppService) {}
  userIsSuperAdmin = this.appService.userIsSuperAdmin
  userIsChainAdmin = this.appService.userIsChainAdmin
  userIsOM = this.appService.userIsOM
  serverInfo: ServerInfo = this.appService.getServerInfo()
}
