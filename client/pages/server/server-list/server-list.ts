import { Component, OnInit, AfterViewChecked } from '@angular/core'
import { Router, ActivatedRoute, NavigationEnd } from '@angular/router'
import { Location } from '@angular/common'
import { FormControl, Validators, FormGroupDirective, NgForm, RequiredValidator, Validator, AbstractControl, ValidationErrors, FormGroup } from '@angular/forms'
import { LoadingController } from '@ionic/angular'

import './server-list.scss'

import { ServerService, Server } from '@app/server.service'
import { ipReg } from '@helpers/utils'
import { SnackBar } from '@helpers/snackbar'
import { FanyiPipe } from '@pipes/fanyi/fanyi'
import { Api } from '@app/app.api'
import { Confirm } from '@helpers/confirm'

type ServerStatus = 'on' | 'off'

interface ServerInfo extends Server {
  status: ServerStatus
}
@Component({
  selector: 'server-list',
  templateUrl: 'server-list.html',
})
export class ServerList implements OnInit {
  constructor(
    private router: Router,
    private snackBar: SnackBar,
    private loadingController: LoadingController,
    private serverService: ServerService,
    private api: Api,
    private confirm: Confirm
  ) {}
  servers: ServerInfo[] = []
  ngOnInit(): void {
    const currentUrl = this.router.url
    this.router.events.subscribe(x => {
      const n = x as NavigationEnd
      if (n) {
        if (n.url === currentUrl) {
          this.reloadServers()
        }
      }
    })
  }
  getServerHost(s: ServerInfo) {
    return `http://${s.ip}:${s.port}`
  }
  handleServerClick(s: ServerInfo) {
    this.api.setServerIp(this.getServerHost(s))
    this.router.navigateByUrl('/nodes')
  }
  async reloadServers() {
    const loading = this.loadingController.create()
    try {
      ;(await loading).present()
      const x = await this.serverService.getServers()
      const infos = x.map(s => {
        return { ...s, status: 'on' } as ServerInfo
      })
      // 从服务器加载信息
      for (const s of infos) {
        this.api.setServerIp(this.getServerHost(s))
        try {
          const info = await this.api.getServerInfo()
          s.managerCount = info.managerCount
          s.chainCount = info.chainCount
          s.userCount = info.userCount
          await this.serverService.updateServer(s)
        } catch (e) {
          console.warn(`warn: server info update (from server) fail: ${s.name}`)
        }
      }

      this.servers = infos.sort((a, b) => a.status.length - b.status.length)
    } catch (e) {
      this.snackBar.open('loadServerFail', 'close')
    } finally {
      ;(await loading).dismiss()
    }
  }

  async handleAddServer() {
    try {
      const success = await this.router.navigateByUrl('/add-server/add')
      if (!success) {
        throw new Error('navicate failed')
      }
    } catch (e) {
      const msg = `${FanyiPipe.transform('add')}${FanyiPipe.transform('failed')}`
      this.snackBar.open(msg, 'close')
    }
  }
}
