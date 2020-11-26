import { Component, OnInit, ViewChildren } from '@angular/core'
import { LoadingController, ViewWillEnter, NavController, ViewWillLeave } from '@ionic/angular'

import './server-list.scss'

import { SnackBar } from '@helpers/snackbar'
import { Api } from '@app/app.api'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { DB } from '@helpers/db'
import { AppService, ServerInfo } from '@app/app.service'
import { Confirm } from '@helpers/confirm'
import { Subscription } from 'rxjs'

@Component({
  selector: 'server-list',
  templateUrl: 'server-list.html',
})
export class ServerList implements OnInit, ViewWillEnter, ViewWillLeave {
  constructor(
    private snackBar: SnackBar,
    private loadingController: LoadingController,
    private confirm: Confirm,
    private db: DB,
    private appService: AppService,
    private api: Api,
    private nav: NavController
  ) {}

  confirmExitApp() {
    this.backEventSub.unsubscribe()
    const sub = this.confirm.open({
      type: 'regular',
      title: '退出应用',
      content: '确定退出应用吗？',
      btn1: '取消',
      btn2: '确定',
    }).afterClosed().subscribe(res => {
      sub.unsubscribe()
      if (res) {
        try {
          // @ts-ignore
          navigator.app.exitApp()
        } catch (e) {
          console.error(e)
          this.snackBar.error(`退出失败，请手动关闭进程`)
        }
      } else {
        // todo: 重新订阅，换个优雅的写法
        this.backEventSub = this.appService.backEvent.subscribe(event => {
          event.preventDefault()
          event.stopPropagation()
          this.confirmExitApp()
        })
      }
    })
  }
  backEventSub: Subscription
  ngOnInit() {
    if (!this.backEventSub) this.backEventSub = this.appService.backEvent.subscribe(event => {
      event.preventDefault()
      event.stopPropagation()
      this.confirmExitApp()
    })
  }
  ionViewWillEnter() {
    if (!this.backEventSub) this.backEventSub = this.appService.backEvent.subscribe(event => {
      event.preventDefault()
      event.stopPropagation()
      this.confirmExitApp()
    })
    this.reloadServers()
  }
  ionViewWillLeave() {
    if (this.backEventSub) this.backEventSub.unsubscribe()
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
    this.nav.navigateForward(['server','login-account'])
  }
  buildQueryTask(url, index): Promise<any> {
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
        .then(info => resolve({ data: info.data, index }))
        .catch(e => reject(e))
    })
  }
  async updateInfoFromServer() {
    // 从服务器加载信息
    const tasks = this.servers.map((server, idx) => {
      const a = `${server.host}/serverInfo`
      const url = /^https?:\/\//i.test(a) ? a : 'http://' + a
      // console.log(url)
      return this.buildQueryTask(url, idx)
        .then(({ data, index }) => {
          server.managerCount = data.managerCount
          server.chainCount = data.chainCount
          server.userCount = data.userCount
          server.status = 'on'
          this.sortServers()
        })
        .catch(e => {
          server.status = 'off'
          console.warn(`warn: server info update (from server) fail: ${server.name}, error info: ${e}`)
        })
    })
    await Promise.all(tasks)
    this.sortServers()
  }
  sortServers() {
    const servers = this.servers
    const sortByTime = (a: ServerInfo, b: ServerInfo) => a.createTime - b.createTime
    const onServers = servers.filter(x => x.status === 'on').sort(sortByTime)
    const offServers = servers.filter(x => x.status === 'off').sort(sortByTime)
    this.servers = [...onServers, ...offServers]
  }
  async reloadServers(event?) {
    if (event) {
      event.target.complete()
    }
    this.alreadySortedOnlineCount = 0
    try {
      const servers = await this.db.servers.getServers()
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
          await this.db.servers.deleteServer(name)
          await this.reloadServers()
        }
      })
  }
}
