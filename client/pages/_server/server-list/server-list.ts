import { Component, OnInit, AfterViewChecked, OnDestroy } from '@angular/core'
import { Router, ActivatedRoute, NavigationEnd } from '@angular/router'
import { Location } from '@angular/common'
import { FormControl, Validators, FormGroupDirective, NgForm, RequiredValidator, Validator, AbstractControl, ValidationErrors, FormGroup } from '@angular/forms'
import { LoadingController, ViewWillEnter, ViewWillLeave } from '@ionic/angular'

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
export class ServerList implements ViewWillEnter {
  constructor(
    private router: Router,
    private snackBar: SnackBar,
    private loadingController: LoadingController,
    private serverService: ServerService,
    private api: Api,
    private confirm: Confirm
  ) {}
  ionViewWillEnter(): void {
    // 禁止返回
    history.pushState(null, null, document.URL)
    this.reloadServers()
  }

  servers: ServerInfo[] = []

  getServerHost(s: ServerInfo) {
    return `http://${this.formatServerIp(s)}`
  }
  formatServerIp(s: ServerInfo) {
    return this.serverService.formatServerIp(s)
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
      this.router.navigateByUrl('/login')
    })
  }
  buildQueryTask(url): Promise<any> {
    return new Promise((resolve, reject) => {
      const ajaxCallback = (res, statusCode) => {
        if (res.code === 0) {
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
    const servers = this.servers;
    const sortByTime = (a:ServerInfo,b:ServerInfo)=>a.createTime-b.createTime
    const onServers = servers.filter(x=>x.status==='on').sort(sortByTime)
    const offServers = servers.filter(x=>x.status==='off').sort(sortByTime)
    this.servers=[...onServers,...offServers]
  }
  async reloadServers() {
    const loading = this.loadingController.create()
    try {
      ;(await loading).present()
      const x = await this.serverService.getServers()
      if (x.length === 0) {
        this.router.navigateByUrl('/server/add?mode=bind')
      }
      this.servers = x.map(s => {
        return { ...s, status: 'off' } as ServerInfo
      })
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
    } catch (e) {
      const msg = `${FanyiPipe.transform('add')}${FanyiPipe.transform('failed')}`
      this.snackBar.open(msg, 'close')
    }
  }
}
