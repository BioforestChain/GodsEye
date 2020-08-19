import { Component } from '@angular/core'
import { Router } from '@angular/router'
import { LoadingController, ViewWillEnter } from '@ionic/angular'

import './server-list.scss'

import { SnackBar } from '@helpers/snackbar'
import { Api } from '@app/app.api'
import { Confirm } from '@helpers/confirm'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { DBServers, Server } from '@helpers/db'
import { AppService } from '@app/app.service'

interface ServerInfo extends Server {
  managerCount: number
  userCount: number
  chainCount: number
  status?: 'on' | 'off'
}

@Component({
  selector: 'server-list',
  templateUrl: 'server-list.html',
})
export class ServerList implements ViewWillEnter {
  constructor(
    private router: Router,
    private snackBar: SnackBar,
    private loadingController: LoadingController,
    private dbServers: DBServers,
    private appService: AppService,
    private api: Api,
    private confirm: Confirm
  ) {}
  ionViewWillEnter(): void {
    // 禁止返回
    history.pushState(null, null, document.URL)
    this.reloadServers()
  }

  servers: ServerInfo[] = []

  getStatIconSuffix(serverInfo: ServerInfo) {
    if (serverInfo.status === 'on') {
      return '_nor'
    } else if (serverInfo.status === 'off') {
      return '_dis'
    }
    return ''
  }
  handleServerClick(serverInfo: ServerInfo) {
    if (serverInfo.status === 'off') {
      return
    }
    this.appService.setServerInfo(serverInfo)
    this.router.navigateByUrl('/login')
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
      this.api.getServerInfo(url, { callback: ajaxCallback }).then(info => resolve(info)).catch(e => reject(e))
    })
  }
  async updateInfoFromServer() {
    // 从服务器加载信息
    const tasks = this.servers.map(server => {
      const url = `//${server.host}/serverInfo`
      // console.log(url)
      return this.buildQueryTask(url).then(({ data }) => {
        server.managerCount = data.managerCount
        server.chainCount = data.chainCount
        server.userCount = data.userCount
        server.status = 'on'
      }).catch(e => {
        server.status = 'off'
        console.warn(`warn: server info update (from server) fail: ${server.name}, error info: ${e}`)
      })
    })
    await Promise.all(tasks)
    const servers = this.servers
    const sortByTime = (a: ServerInfo, b: ServerInfo) => a.createTime - b.createTime
    const onServers = servers.filter(x => x.status === 'on').sort(sortByTime)
    const offServers = servers.filter(x => x.status === 'off').sort(sortByTime)
    this.servers = [...onServers, ...offServers]
  }
  @asyncLoadingGenerator()
  async reloadServers() {
    try {
      const servers = await this.dbServers.getServers()
      if (servers.length === 0) {
        this.router.navigateByUrl('/server/add/bind')
      }
      this.servers = servers.map((s: any) => {
        return { ...s, status: 'off', managerCount: '--', userCount: '--', chainCount: '--' } as ServerInfo
      })
      this.updateInfoFromServer()
    } catch (e) {
      console.error(e)
      this.snackBar.open('loadServerFail', 'close')
    } finally {
    }
  }

  async handleAddServer() {
    this.router.navigate(['server', 'add', 'add'])
  }
}
