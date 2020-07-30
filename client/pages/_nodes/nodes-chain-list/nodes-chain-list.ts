import { Component, OnInit, ViewChild } from '@angular/core'

import './nodes-chain-list.scss'
import { Api } from '@app/app.api'
import { Router } from '@angular/router'
import { SnackBar } from '@helpers/snackbar'
import * as monent from 'moment'
import { LoadingController, ViewWillEnter } from '@ionic/angular'
import { ServerService, SelectedServer } from '@app/server.service'
import Swiper from 'swiper'
import 'swiper/css/swiper.css'
import { Confirm } from '@helpers/confirm'
import { MatDrawer } from '@angular/material/sidenav'
import { AppService, UserInfo } from '@app/app.service'
import { FanyiPipe } from '@pipes/fanyi/fanyi'

@Component({
  selector: 'nodes-chain-list',
  templateUrl: 'nodes-chain-list.html',
})
export class NodesChainList implements ViewWillEnter {
  public list: { magic: string; createdAt: string; bnid: string }[]
  server: SelectedServer
  swiper: Swiper
  userInfo: UserInfo
  @ViewChild('sidenav') sidenav: MatDrawer
  constructor(
    private api: Api,
    private appService: AppService,
    private snackBar: SnackBar,
    private router: Router,
    private loadingController: LoadingController,
    private serverService: ServerService,
    private confirm: Confirm
  ) {}
  getStatIconSuffix(s: any) {
    if (s.status === 'on') {
      return '_nor'
    } else if (s.status === 'off') {
      return '_dis'
    }
    return ''
  }
  get isNormalUser() {
    return this.userInfo.role===0
  }
  get accountManagementUrl() {
    let url = ''
    if(this.isNormalUser){
      url= `../account-detail/${this.userInfo.email}`
    }else{
      url = `../account-manage`
    }
    return url;
  }
  ionViewWillEnter() {
    this.userInfo = this.appService.getUserInfo()
    this.getChainList()
  }
  async getChainList() {
    this.swiper && this.swiper.destroy(false)
    const loading = this.loadingController.create()
    try {
      ;(await loading).present()
      this.server = await this.serverService.getCurrentServer()
      if (!this.server) {
        this.router.navigate(['server', 'list'])
      }
      const res = await this.api.getChainList({ limit: 50, offset: 0 })
      this.list = res.data.data.infos.map(item => {
        item.createdAt = monent(item.createdAt).format('YYYY.MM.DD')
        const bnid = item.bnid === 'c' ? 'chain.testNetwork' : 'chain.mainNetwork'
        item.bnid=FanyiPipe.transform(bnid)
        return item
      })
      setTimeout(() => {
        this.swiper = new Swiper('.swiper-container', {
          slidesPerView: 'auto',
        })
      }, 500)
    } catch (e) {
      console.error(e)
      this.list = []
    } finally {
      ;(await loading).dismiss()
    }
  }
  goDetail(magic) {
    console.log(magic)
    this.snackBar.open('Coming soon', 'error')
  }
  async deleteChain(magic) {
    const d = await this.confirm.open({
      style: 'regular',
      regularConfig: {
        title: '确定要删除吗',
        actions: [
          {
            text: '确定',
            action: async () => {
              const res = await this.api.deleteChain({ magic })
              if (res.code === 0) {
                this.snackBar.success(`操作成功`)
                this.getChainList()
              } else {
                this.snackBar.error(`Res${res.code}`)
              }
              d.close()
            },
          },
          {
            text: '取消',
            action: () => {
              d.close()
            },
          },
        ],
      },
    })
  }
  async logout() {
    const d = this.confirm.open({
      style: 'regular',
      regularConfig: {
        title: 'logoutServer',
        content: 'logoutServerConfirm',
        actions: [
          { text: 'cancel', action: () => {} },
          {
            text: 'confirm',
            highlight: true,
            action: async () => {
              const res = await this.api.logout()
              if (res.code === 0) {
                await this.sidenav.close()
                this.router.navigate(['server'])
              } else {
                this.snackBar.error(`Res${res.code}`)
              }
            },
          },
        ],
      },
    })
  }
}
