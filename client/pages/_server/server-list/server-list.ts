import { Component, ViewChildren, Injectable } from '@angular/core'
import { LoadingController, ViewWillEnter, NavController, ViewWillLeave } from '@ionic/angular'

import './server-list.scss'

import { SnackBar } from '@helpers/snackbar'
import { Api } from '@app/app.api'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { DBServers } from '@helpers/db'
import { AppService, ServerInfo } from '@app/app.service'
import { Confirm } from '@helpers/confirm'
import { ServerService } from '../server.service'

@Component({
  selector: 'server-list',
  templateUrl: 'server-list.html',
})
export class ServerList implements ViewWillEnter, ViewWillLeave {
  constructor(
    private snackBar: SnackBar,
    private loadingController: LoadingController,
    private confirm: Confirm,
    private dbServers: DBServers,
    private appService: AppService,
    private api: Api,
    private nav: NavController,
    private serverService: ServerService
  ) {
    this.serverService.list.subscribe(s => {
      if (s.servers === null) {
        this.snackBar.open('loadServerFail', 'close')
        return
      }
      if (s.servers.length === 0) {
        this.nav.navigateForward(['server', 'add', 'bind'])
      }
      if ((s.type === 'unsorted' && this.servers.length === 0) || s.type === 'sorted') {
        this.servers = s.servers
      }
    })
  }

  ionViewWillEnter(): void {
    this.serverService.startUpdating()
  }
  ionViewWillLeave() {
    this.serverService.stopUpdating()
    this.servers = []
    this.alreadySortedOnlineCount = 0
  }
  @ViewChildren('slides') slides
  slidesActiveAny(i) {
    this.slides.forEach((item, index) => {
      if (i === index) return
      item.slideTo(0)
    })
  }

  servers: ServerInfo[] = []
  alreadySortedOnlineCount = 0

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

  @asyncLoadingGenerator()
  async reloadServers(event?) {
    await this.serverService.reloadServers()
    if (event) {
      event.target.complete()
    }
  }

  async handleAddServer() {
    this.nav.navigateForward(['server', 'add', 'add'])
  }
  @asyncLoadingGenerator()
  async deleteServer(name: string) {
    this.confirm
      .open({
        type: 'regular',
        title: '删除服务器',
        content: '确定删除该服务器吗？删除后，将不可管理该服务器的节点',
        btn1: '取消',
        btn2: '确定',
      })
      .afterClosed()
      .subscribe(async x => {
        if (x) {
          await this.dbServers.deleteServer(name)
          await this.reloadServers()
        }
      })
  }
}
