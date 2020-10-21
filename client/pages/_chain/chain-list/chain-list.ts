import { Component, ViewChild, ViewChildren } from '@angular/core'

import './chain-list.scss'
import { Api } from '@app/app.api'
import { SnackBar } from '@helpers/snackbar'
import { LoadingController, ViewWillEnter, ViewWillLeave } from '@ionic/angular'
import { Confirm } from '@helpers/confirm'
import { MatDrawer } from '@angular/material/sidenav'
import { AppService, UserInfo } from '@app/app.service'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { NavController } from '@ionic/angular'
import * as _ from 'lodash'

@Component({
  selector: 'chain-list',
  templateUrl: 'chain-list.html',
})
export class ChainList implements ViewWillEnter, ViewWillLeave {
  public list: { gensisBlockSignature: string; chainName: string; magic: string; createdAt: string; bnid: string; manager?: { email: string; name: string } }[]
  serverInfo = this.appService.getServerInfo()
  userInfo: UserInfo
  @ViewChild('sidenav') sidenav: MatDrawer

  @ViewChildren('slides') slides
  slidesActiveAny(i) {
    this.slides.forEach((item, index) => {
      if (i === index) return
      item.slideTo(0)
    })
  }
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
  }
  getManagerName(item) {
    if (!item) {
      return undefined
    }
    if (!item.manager) {
      return undefined
    }
    return _.take(item.manager as any[], 5)
      .map(x => x.name)
      .join('、')
  }
  getStatIconSuffix(s: any) {
    if (s.status === 'on') {
      return '_nor'
    } else if (s.status === 'off') {
      return '_dis'
    }
    return ''
  }
  gotoAdminManagement(gensisBlockSignature) {
    if (this.appService.userIsSuperAdmin) {
      this.nav.navigateForward(['chain', 'admin-manage', gensisBlockSignature])
    } else {
      const sub = this.confirm
        .open({
          type: 'regular',
          title: '无权限',
          content: '当前登录账号无权限',
          btn2: '确定',
          showClose: true,
        })
        .afterClosed()
        .subscribe(res => {
          sub.unsubscribe()
        })
    }
  }
  async gotoAccountManagement() {
    let url = ''
    if (this.appService.userIsSuperAdmin) {
      url = `/server/account-manage`
    } else {
      url = `/server/account-detail/${this.userInfo.email}`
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
    const res = await this.api.getChainList({ limit: 50, offset: 0 })
    this.list = res.data.infos
    if (event) {
      event.target.complete()
    }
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
    const res = await this.api.getServerInfo(`/serverInfo`, { callback: ajaxCallback })
    this.serverInfo = { ...this.serverInfo, ...res.data }
  }
  goDetail(item) {
    // console.log(magic)
    // if (!this.userIsSuperAdmin) {
    this.appService.setChainInfo(item)
    this.nav.navigateRoot(['node'])
    // } else {
    //   const d = this.confirm.open({
    //     type: 'regular',
    //     btn2: '确定',
    //     title: '提示',
    //     showClose: true,
    //     content: '请登录管理员或者节点管理员账号管理节点',
    //   }).afterClosed().subscribe(x => {
    //     d.unsubscribe()
    //   })
    // }
  }

  async deleteChain(gensisBlockSignature) {
    const sub = this.confirm
      .open({ type: 'regular', btn1: 'cancel', btn2: 'confirm', content: '确定要删除吗' })
      .afterClosed()
      .subscribe(async res => {
        sub.unsubscribe()
        if (res) {
          const r = await this.api.deleteChain({ gensisBlockSignature })
          if (r.code === 0) {
            this.snackBar.success(`操作成功`)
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
          this.api.logout()
          this.nav.navigateRoot(['server'])
          // if (res.code === 0) {
          //   this.nav.navigateRoot(['server'])
          // } else {
          //   this.snackBar.error(`r_${res.code}`)
          // }
        }
      })
  }
}
