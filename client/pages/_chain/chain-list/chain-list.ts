import { Component, OnInit, ViewChild, ViewChildren, QueryList } from '@angular/core'

import './chain-list.scss'
import { Api } from '@app/app.api'
import { Router } from '@angular/router'
import { SnackBar } from '@helpers/snackbar'
import * as monent from 'moment'
import { LoadingController, ViewWillEnter, ViewWillLeave } from '@ionic/angular'
import { ServerService, SelectedServer } from '@app/server.service'
import { Confirm } from '@helpers/confirm'
import { MatDrawer } from '@angular/material/sidenav'
import { AppService, UserInfo } from '@app/app.service'
import { FanyiPipe } from '@pipes/fanyi/fanyi'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { SliderOperate } from '@components/slider-operate/slider-operate'

@Component({
  selector: 'chain-list',
  templateUrl: 'chain-list.html',
})
export class ChainList implements ViewWillEnter,ViewWillLeave {
  public list: { magic: string; createdAt: string; bnid: string }[]
  server: SelectedServer
  userInfo: UserInfo
  @ViewChild('sidenav') sidenav: MatDrawer
  @ViewChildren('op') ops: QueryList<SliderOperate>
  constructor(
    private api: Api,
    private appService: AppService,
    private snackBar: SnackBar,
    private router: Router,
    private loadingController: LoadingController,
    private serverService: ServerService,
    private confirm: Confirm
  ) {}
  ionViewWillLeave(): void {
    this.list=[]
  }
  getStatIconSuffix(s: any) {
    if (s.status === 'on') {
      return '_nor'
    } else if (s.status === 'off') {
      return '_dis'
    }
    return ''
  }
  get isNormalUser() {
    return this.userInfo.role === 0
  }
  get accountManagementUrl() {
    let url = ''
    if (this.isNormalUser) {
      url = `/server/account-detail/${this.userInfo.email}`
    } else {
      url = `/server/account-manage`
    }
    return url
  }
  ionViewWillEnter() {
    this.userInfo = this.appService.getUserInfo()
    this.getChainList()
  }
  @asyncLoadingGenerator()
  async getChainList() {
    // this.swiper && this.swiper.destroy(false)
    try {
      this.server = await this.serverService.getCurrentServer()
      if (!this.server) {
        this.router.navigate(['server', 'list'])
      }
      const res = await this.api.getChainList({ limit: 50, offset: 0 })
      this.list = res.data.data.infos.map(item => {
        item.createdAt = monent(item.createdAt).format('YYYY.MM.DD')
        const bnid = item.bnid === 'c' ? 'c_testNetwork' : 'c_mainNetwork'
        item.bnid = FanyiPipe.transform(bnid)
        return item
      })
    } catch (e) {
      console.error(e)
      this.list = []
    } finally {
    }
  }
  goDetail(magic) {
    console.log(magic)
    this.router.navigate(['node', 'list'])
    this.snackBar.open('Coming soon', 'error')
  }

  async deleteChain(magic) {
    const sub = this.confirm
      .open({ type: 'regular', btn1: 'cancel', btn2: 'confirm', content: '确定要删除吗' })
      .afterClosed()
      .subscribe(async res => {
        sub.unsubscribe()
        if (res) {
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
            await this.sidenav.close()
            this.router.navigate(['server'])
          } else {
            this.snackBar.error(`r_${res.code}`)
          }
        }
      })
  }
}
