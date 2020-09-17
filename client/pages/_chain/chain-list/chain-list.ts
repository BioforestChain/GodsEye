import { Component, ViewChild } from '@angular/core'

import './chain-list.scss'
import { Api } from '@app/app.api'
import { SnackBar } from '@helpers/snackbar'
import { LoadingController, ViewWillEnter, ViewWillLeave } from '@ionic/angular'
import { Confirm } from '@helpers/confirm'
import { MatDrawer } from '@angular/material/sidenav'
import { AppService, UserInfo } from '@app/app.service'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { NavController } from '@ionic/angular'


import { SwiperManager } from '@helpers/swipe-manager'
@Component({
  selector: 'chain-list',
  templateUrl: 'chain-list.html',
})
export class ChainList implements ViewWillEnter, ViewWillLeave {
  public list: { magic: string; createdAt: string; bnid: string; manager?: { email: string; name: string } }[] = []
  serverInfo = this.appService.getServerInfo()
  userInfo: UserInfo
  @ViewChild('sidenav') sidenav: MatDrawer
  

  constructor(
    private api: Api,
    public appService: AppService,
    private snackBar: SnackBar,
    private loadingController: LoadingController,
    private confirm: Confirm,
    private swMgr: SwiperManager,
    private nav: NavController
  ) {
    this.swMgr.init('magic')
  }

  ionViewWillLeave() {
    this.swMgr.destroySwipers()
    this.list = []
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
  }
  @asyncLoadingGenerator()
  async getChainList(event?) {
    this.swMgr.destroySwipers()
    const res = await this.api.getChainList({ limit: 50, offset: 0 })
    this.list = res.data.infos
    setTimeout(() => {
      this.swMgr.setupSwipers(this.list,this.appService.userIsSuperAdmin)
      if(event){
        event.target.complete()
      }
    }, 500)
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
            this.swMgr.removeSwiper(magic)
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
