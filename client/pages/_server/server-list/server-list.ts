import { Component } from '@angular/core'
import { Router } from '@angular/router'
import { LoadingController, ViewWillEnter, NavController, ViewWillLeave } from '@ionic/angular'

import './server-list.scss'

import { SnackBar } from '@helpers/snackbar'
import { Api } from '@app/app.api'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { DBServers } from '@helpers/db'
import { AppService, ServerInfo } from '@app/app.service'

@Component({
  selector: 'server-list',
  templateUrl: 'server-list.html',
})
export class ServerList implements ViewWillEnter, ViewWillLeave {
  constructor(
    private snackBar: SnackBar,
    private loadingController: LoadingController,
    private dbServers: DBServers,
    private appService: AppService,
    private api: Api,
    private nav: NavController
  ) {}
  ionViewWillEnter(): void {
    // 禁止返回
    history.pushState(null, null, document.URL)
    this.reloadServers()
  }
  ionViewWillLeave() {
    this.servers=[]
    this.alreadySortedOnlineCount=0
  }

  servers: ServerInfo[] = []
  alreadySortedOnlineCount=0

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
    this.nav.navigateRoot(['login'])
  }
  buildQueryTask(url,index): Promise<any> {
    return new Promise((resolve, reject) => {
      const ajaxCallback = (res, statusCode) => {
        if (res.code === 0) {
          return Promise.resolve(res)
        } else {
          return Promise.reject(res)
        }
      }
      this.api.getServerInfo(url, { callback: ajaxCallback }).then(info => resolve({data:info.data,index})).catch(e => reject(e))
    })
  }
  async updateInfoFromServer() {
    // 从服务器加载信息
    const tasks = this.servers.map((server,idx) => {
      const url = `//${server.host}/serverInfo`
      // console.log(url)
      return this.buildQueryTask(url,idx).then(({ data,index }) => {
        server.managerCount = data.managerCount
        server.chainCount = data.chainCount
        server.userCount = data.userCount
        server.status = 'on'
        // 更新在线的这条记录
        const tobeExchanged = this.servers[this.alreadySortedOnlineCount]
        this.servers[this.alreadySortedOnlineCount++]=server
        this.servers[index]=tobeExchanged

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
  async reloadServers(event?) {
    this.alreadySortedOnlineCount = 0
    try {
      const servers = await this.dbServers.getServers()
      if (servers.length === 0) {
        this.nav.navigateForward(['server', 'add', 'bind'])
      }
      this.servers = servers.map((s: any) => {
        return { ...s, status: 'off', managerCount: '--', userCount: '--', chainCount: '--' } as ServerInfo
      })
      this.updateInfoFromServer()
    } catch (e) {
      console.error(e)
      this.snackBar.open('loadServerFail', 'close')
    } finally {
      if(event) {
        event.target.complete()
      }
    }
  }

  async handleAddServer() {
    this.nav.navigateForward(['server', 'add', 'add'])
  }
}
