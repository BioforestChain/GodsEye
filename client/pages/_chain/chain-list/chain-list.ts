import { Component, ViewChild, ViewChildren, QueryList, AfterViewInit } from '@angular/core'

import './chain-list.scss'
import { Api } from '@app/app.api'
import { SnackBar } from '@helpers/snackbar'
import { LoadingController, ViewWillEnter, ViewWillLeave, ViewDidEnter } from '@ionic/angular'
import { Confirm } from '@helpers/confirm'
import { MatDrawer } from '@angular/material/sidenav'
import { AppService, UserInfo } from '@app/app.service'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { NavController } from '@ionic/angular'

import Swiper from 'swiper'
import 'swiper/swiper.scss'
@Component({
  selector: 'chain-list',
  templateUrl: 'chain-list.html',
})
export class ChainList implements ViewWillEnter, ViewWillLeave {
  public list: { magic: string; createdAt: string; bnid: string; manager?: { email: string; name: string } }[] = []
  serverInfo = this.appService.getServerInfo()
  userInfo: UserInfo
  @ViewChild('sidenav') sidenav: MatDrawer
  @ViewChildren('slide') slides: QueryList<HTMLDivElement>
  queryListSub

  swipers = new Map<string, Swiper>()
  lastSwiper: Swiper
  constructor(
    private api: Api,
    public appService: AppService,
    private snackBar: SnackBar,
    private loadingController: LoadingController,
    private confirm: Confirm,
    private nav: NavController
  ) {}

  ionViewWillLeave() {
    this.list = []
    if (this.queryListSub) {
      this.queryListSub.unsubscribe()
    }
  }
  setupSwipers() {
    const canOperate = this.appService.userIsSuperAdmin
    for (const x of this.list) {
      const swiper = new Swiper(`.swiper-container[data-key='${x.magic}']`, {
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

      this.swipers.set(x.magic, swiper)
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
  getManagerName(item) {
    if (!item) {
      return undefined
    }
    if (!item.manager) {
      return undefined
    }
    return item.manager.name
  }
  getStatIconSuffix(s: any) {
    if (s.status === 'on') {
      return '_nor'
    } else if (s.status === 'off') {
      return '_dis'
    }
    return ''
  }
  async gotoAccountManagement() {
    let url = ''
    if (this.appService.userIsNodeAdmin) {
      url = `/server/account-detail/${this.userInfo.email}`
    } else {
      url = `/server/account-manage`
    }
    await this.sidenav.close()
    this.nav.navigateRoot(url)
  }
  async ionViewWillEnter() {
    this.userInfo = this.appService.getUserInfo()
    await this.reloadServerInfo()
    this.getChainList()
    this.queryListSub = this.slides.changes.subscribe((x: QueryList<any>) => {
      this.destroySwipers()
      setTimeout(() => {
        this.setupSwipers()
      }, 500)
    })
  }
  @asyncLoadingGenerator()
  async getChainList() {
    const res = await this.api.getChainList({ limit: 50, offset: 0 })
    this.list = res.data.infos
  }
  @asyncLoadingGenerator()
  async reloadServerInfo() {
    const ajaxCallback = (res, statusCode) => {
      if (res.code === 0) {
        return Promise.resolve(res)
      } else {
        return Promise.reject(res)
      }
    }
    const res = await this.api.getServerInfo(`//${this.serverInfo.host}/serverInfo`, { callback: ajaxCallback })
    this.serverInfo = { ...this.serverInfo, ...res.data }
  }
  goDetail(item) {
    // console.log(magic)
    if (!this.appService.userIsSuperAdmin) {
      this.appService.setChainInfo(item)
      this.nav.navigateRoot(['node'])
    }
  }

  async deleteChain(magic) {
    const sub = this.confirm
      .open({ type: 'regular', btn1: 'cancel', btn2: 'confirm', content: '确定要删除吗' })
      .afterClosed()
      .subscribe(async res => {
        sub.unsubscribe()
        if (res) {
          const r = await this.api.deleteChain({ magic })
          if (r.code === 0) {
            this.snackBar.success(`操作成功`)
            this.lastSwiper.destroy(true, true)
            this.swipers.delete(magic)
            this.lastSwiper = null
            this.getChainList()
            await this.reloadServerInfo()
          } else {
            this.snackBar.error(`r_${r.code}`)
          }
        }
      })
  }

  logout() {
    const sub = this.confirm
      .open({
        type: 'regular',
        title: 'logoutServer',
        content: 'logoutServerConfirm',
        btn1: 'cancel',
        btn2: 'confirm',
      })
      .afterClosed()
      .subscribe(async res => {
        sub.unsubscribe()
        if (res) {
          const res = await this.api.logout()
          if (res.code === 0) {
            this.nav.navigateRoot(['server'])
          } else {
            this.snackBar.error(`r_${res.code}`)
          }
        }
      })
  }
}
