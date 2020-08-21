import { Component, ViewChild, ViewChildren, QueryList } from '@angular/core'

import './chain-list.scss'
import { Api } from '@app/app.api'
import { SnackBar } from '@helpers/snackbar'
import * as monent from 'moment'
import { LoadingController, ViewWillEnter, ViewWillLeave } from '@ionic/angular'
import { Confirm } from '@helpers/confirm'
import { MatDrawer } from '@angular/material/sidenav'
import { AppService, ServerInfo, UserInfo } from '@app/app.service'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { SliderOperate } from '@components/slider-operate/slider-operate'
import { NavController } from '@ionic/angular'

@Component({
  selector: 'chain-list',
  templateUrl: 'chain-list.html',
})
export class ChainList implements ViewWillEnter, ViewWillLeave {
  public list: { magic: string; createdAt: string; bnid: string; manager?: { email: string; name: string } }[]
  serverInfo: any = this.appService.getServerInfo()
  userInfo: UserInfo
  @ViewChild('sidenav') sidenav: MatDrawer
  @ViewChildren('op') ops: QueryList<SliderOperate>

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
  ionViewWillEnter() {
    this.userInfo = this.appService.getUserInfo()
    this.getChainList()
  }
  @asyncLoadingGenerator()
  async getChainList() {
    const res = await this.api.getChainList({ limit: 50, offset: 0 })
    this.list = res.data.infos.map(item => {
      item.createdAt = monent(item.createdAt).format('YYYY.MM.DD')
      return item
    })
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
          await this.sidenav.close()
          const res = await this.api.deleteChain({ magic })
          if (res.code === 0) {
            this.snackBar.success(`操作成功`)
            this.getChainList()
          } else {
            this.snackBar.error(`r_${res.code}`)
          }
        }
      })
  }
  selectChain(magic: string) {
    this.ops
      .filter(x => x.key !== magic)
      .forEach(x => {
        x.slideReset()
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
