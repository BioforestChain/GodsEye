import { Component, OnInit, AfterViewChecked, OnDestroy } from '@angular/core'
import { Router, ActivatedRoute, NavigationEnd } from '@angular/router'
import { Location } from '@angular/common'
import { FormControl, Validators, FormGroupDirective, NgForm, RequiredValidator, Validator, AbstractControl, ValidationErrors, FormGroup } from '@angular/forms'
import { LoadingController } from '@ionic/angular'

import './server-list.scss'

import { ServerService, Server, SelectedServer } from '@app/server.service'
import { ipReg } from '@helpers/utils'
import { SnackBar } from '@helpers/snackbar'
import { FanyiPipe } from '@pipes/fanyi/fanyi'
import { Api } from '@app/app.api'
import { Confirm } from '@helpers/confirm'

type ServerInfo = SelectedServer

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
    this.serverService.selectServer(s).then(() => {
      this.api.setServerIp(this.getServerHost(s))
      this.router.navigateByUrl('/login')
    })
  }
  buildQueryTask(url): Promise<any> {
    return new Promise((resolve, reject) => {
      const ajaxCallback = (res, statusCode) => {
        if (statusCode === 200) {
          return Promise.resolve(res)
        } else {
          return Promise.reject(res)
        }
      }

      this.api
        .getServerInfo(url, { callback: ajaxCallback })
        .then(info => resolve(info))
        .catch(e => reject(e))
    })
  }
  async updateInfoFromServer() {
    // 从服务器加载信息
    const tasks = this.servers.map(s => {
      const url = `${this.getServerHost(s)}/serverInfo`
      return this.buildQueryTask(url)
        .then(info => {
          const { data } = info
          s.managerCount = data.managerCount
          s.chainCount = data.chainCount
          s.userCount = data.userCount
          s.status = 'on'
          return this.serverService.updateServer(s)
        })
        .catch(e => {
          s.status = 'off'
          console.warn(`warn: server info update (from server) fail: ${s.name}`)
        })
    })
    await Promise.all(tasks)
  }
  async reloadServers() {
    console.log(`loading servers`)
    const loading = this.loadingController.create()
    try {
      ;(await loading).present()
      const x = await this.serverService.getServers()
      if (x.length === 0) {
        // 重置计数器
        this.navigationEndCount = 0
        this.router.navigateByUrl('/server/add?mode=bind')
      }
      const infos = x.map(s => {
        return { ...s, status: 'off' } as ServerInfo
      })
      this.servers = infos.sort((a, b) => a.status.length - b.status.length)

      this.updateInfoFromServer()
    } catch (e) {
      this.snackBar.open('loadServerFail', 'close')
    } finally {
      ;(await loading).dismiss()
    }
  }

  async handleAddServer() {
    try {
      const success = await this.router.navigate(['server', 'add'])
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
