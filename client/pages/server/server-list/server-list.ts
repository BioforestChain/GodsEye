import { Component, OnInit, AfterViewChecked, OnDestroy } from '@angular/core'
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
export class ServerList implements OnInit, OnDestroy {
  constructor(
    private router: Router,
    private snackBar: SnackBar,
    private loadingController: LoadingController,
    private serverService: ServerService,
    private api: Api,
    private confirm: Confirm
  ) {}

  servers: ServerInfo[] = []
  updateServerInfoHandle: NodeJS.Timeout
  navigationEndCount = 0
  ngOnDestroy(): void {
    clearTimeout(this.updateServerInfoHandle)
  }
  ngOnInit(): void {
    // 禁止返回
    history.pushState(null, null, document.URL)
    const currentUrl = this.router.url
    this.router.events.subscribe(x => {
      const n = x as NavigationEnd
      if (n) {
        if (n.urlAfterRedirects === currentUrl) {
          this.navigationEndCount++
          if (this.navigationEndCount === 1) {
            // 只在第一次触发的时候加载，因为可能会触发好几次
            this.reloadServers()
          }
        }
      }
    })
  }
  getServerHost(s: ServerInfo) {
    return `http://${this.formatServerIp(s)}`
  }
  formatServerIp(s: ServerInfo) {
    let host = `${s.ip}`
    if (s.port) {
      host += `:${s.port}`
    }
    return host
  }
  getStatIconSuffix(s: ServerInfo) {
    if (s.status === 'on') {
      return '_nor'
    } else if (s.status === 'off') {
      return '_dis'
    }
    return ''
  }
  handleServerClick(s: ServerInfo) {
    if (s.status === 'off') {
      return
    }
    this.api.setServerIp(this.getServerHost(s))
    this.router.navigateByUrl('/login')
  }
  async updateInfoFromServer() {
    // 从服务器加载信息
    for (const s of this.servers) {
      if (this.navigationEndCount === 0) {
        break
      }
      this.api.setServerIp(this.getServerHost(s))
      try {
        const info = await this.api.getServerInfo()
        s.managerCount = info.managerCount
        s.chainCount = info.chainCount
        s.userCount = info.userCount
        await this.serverService.updateServer(s)
      } catch (e) {
        s.status = 'off'
        console.warn(`warn: server info update (from server) fail: ${s.name}`)
      }
    }
  }
  async reloadServers() {
    console.log(`loading servers`)
    const loading = this.loadingController.create()
    try {
      ;(await loading).present()
      const x = await this.serverService.getServers()
      const infos = x.map(s => {
        return { ...s, status: 'off' } as ServerInfo
      })
      this.servers = infos.sort((a, b) => a.status.length - b.status.length)

      this.updateServerInfoHandle = setTimeout(() => {
        this.updateInfoFromServer()
      }, 100)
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
      // 重置计数器，手动调用onDestroy，因为路由跳走的时候不会触发
      this.navigationEndCount = 0
      this.ngOnDestroy()
    } catch (e) {
      const msg = `${FanyiPipe.transform('add')}${FanyiPipe.transform('failed')}`
      this.snackBar.open(msg, 'close')
    }
  }
}
