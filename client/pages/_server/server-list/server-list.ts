import { Component, ViewChildren, QueryList } from '@angular/core'
import { Router } from '@angular/router'
import { LoadingController, ViewWillEnter, NavController, ViewWillLeave } from '@ionic/angular'

import './server-list.scss'

import { SnackBar } from '@helpers/snackbar'
import { Api } from '@app/app.api'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { DBServers } from '@helpers/db'
import { AppService, ServerInfo } from '@app/app.service'
import { Confirm } from '@helpers/confirm'
import Swiper from 'swiper'
import 'swiper/swiper.scss'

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
    private nav: NavController
  ) {}
  @ViewChildren('slide') slides: QueryList<HTMLDivElement>
  swipers = new Map<string, Swiper>()
  lastSwiper: Swiper
  ionViewWillEnter(): void {
    // 禁止返回
    history.pushState(null, null, document.URL)
    this.reloadServers()
  }
  ionViewWillLeave() {
    this.servers = []
    this.alreadySortedOnlineCount = 0
  }

  servers: ServerInfo[] = []
  alreadySortedOnlineCount = 0
  setupSwipers() {
    const canOperate = true
    for (const x of this.servers) {
      const swiper = new Swiper(`.swiper-container[data-key='${x.name}']`, {
        slidesPerView: 'auto',
        allowSlideNext: canOperate,
        allowSlidePrev: canOperate,
        on: {
          reachEnd: () => {
            if (this.lastSwiper) {
              const lastKey = this.lastSwiper.el.dataset['key']
              if (lastKey !== swiper.el.dataset['key']) {
                this.lastSwiper.slideReset()
              }
            }
            this.lastSwiper = swiper
          },
        },
      })

      this.swipers.set(x.name, swiper)
    }
  }
  destroySwipers() {
    if (this.swipers) {
      this.swipers.forEach(x => {
        if (x) {
          x.destroy(true, true)
        }
      })
      this.swipers.clear()
    }
    if (this.lastSwiper) {
      this.lastSwiper.destroy(true, true)
      this.lastSwiper = null
    }
  }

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
      const url = `//${server.host}/serverInfo`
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
  @asyncLoadingGenerator()
  async reloadServers(event?) {
    this.destroySwipers()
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
      if (event) {
        event.target.complete()
      }

      setTimeout(() => {
        this.setupSwipers()
      }, 500)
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
        title:'删除服务器',
        content: '确定删除该服务器吗？删除后，将不可管理该服务器的节点',
        btn1: '取消',
        btn2: '确定',
      })
      .afterClosed()
      .subscribe(async x => {
        if (x) {
          await this.dbServers.deleteServer(name)
          this.lastSwiper.destroy(true, true)
          this.swipers.delete(name)
          this.lastSwiper = null
          await this.reloadServers()
        }
      })
  }
}
