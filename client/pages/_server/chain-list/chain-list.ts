import { Component, NgZone, OnDestroy, ViewChildren } from '@angular/core'

import './chain-list.scss'
import { Api } from '@app/app.api'
import { SnackBar } from '@helpers/snackbar'
import { createAnimation, LoadingController, ModalController, ViewWillEnter, ViewWillLeave } from '@ionic/angular'
import { Confirm } from '@helpers/confirm'
import { AppService, UserInfo } from '@app/app.service'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { NavController } from '@ionic/angular'
import * as _ from 'lodash'
import { ChainListLeft } from './chain-list-left/chain-list-left'
import { Subscription } from 'rxjs'

@Component({
  selector: 'chain-list',
  templateUrl: 'chain-list.html',
})
export class ChainList implements ViewWillEnter, ViewWillLeave, OnDestroy {
  public list: { gensisBlockSignature: string; chainName: string; magic: string; createdAt: string; bnid: string; manager?: { email: string; name: string } }[]
  serverInfo = this.appService.getServerInfo()
  userInfo: UserInfo
  hasAuthorizationKey = true
  chainListLeftModal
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
    private zone: NgZone,
    private modal: ModalController,
    private nav: NavController
  ) {}
  backEventSub: Subscription
  loading = false
  ionViewWillEnter() {
    this.backEventSub = this.appService.backEvent.subscribe(event => {
      event.detail.register(10, next => {
        this.zone.run(() => {
          this.logout()
        })
      })
    })
    this.userInfo = this.appService.getUserInfo()
    this.reload()
  }
  // 跳转到其他路由不触发，所以要onDestroy
  ionViewWillLeave() {
    if (this.backEventSub) this.backEventSub.unsubscribe()
    if (this.chainListLeftModal) this.chainListLeftModal.dismiss()
  }
  ngOnDestroy () {
    if (this.backEventSub) this.backEventSub.unsubscribe()
    if (this.chainListLeftModal) this.chainListLeftModal.dismiss()
  }
  getManagerName(item) {
    if (!item) {
      return undefined
    }
    if (!item.manager) {
      return undefined
    }
    return _.take(item.manager as any[], 5).map(x => x.name).join('、')
  }
  gotoAdminManagement(gensisBlockSignature) {
    this.nav.navigateForward(['server', 'chain-admin-manage', gensisBlockSignature])
  }
  async reload(event?) {
    this.loading = true
    try {
      await this.getChainList()
      await this.reloadServerInfo()
      await this.getAuthorizeKey()
    } finally {
      this.loading = false
      if (event) {
        event.target.complete()
      }
    }
  }
  async getChainList(event?) {
    try {
      const res = await this.api.getChainList({ limit: 50, offset: 0 })
      this.list = res.data.infos
    } finally {
      if (event) {
        event.target.complete()
      }
    }
  }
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
  async getAuthorizeKey() {
    const res = await this.api.getAuthorizeKey()
    this.hasAuthorizationKey = res.data && res.data.length > 0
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
    const sub = this.confirm.open({
      type: 'regular',
      btn1: 'cancel',
      btn2: 'confirm',
      content: '确定要删除吗',
    }).afterClosed().subscribe(async res => {
      sub.unsubscribe()
      if (res) {
        const r = await this.api.deleteChain({ gensisBlockSignature })
        if (r.code === 0) {
          this.snackBar.success(`操作成功`)
          this.getChainList()
          this.reloadServerInfo()
        } else {
          this.snackBar.error(`r_${r.code}`)
        }
      }
    })
  }

  async showChainListLeft() {
    this.chainListLeftModal = await this.modal.create({
      component: ChainListLeft,
      componentProps: {
        serverInfo: this.serverInfo,
        hasAuthorizationKey: this.hasAuthorizationKey
      },
      enterAnimation: enterAnimation,
      leaveAnimation: leaveAnimation,
    })
    await this.chainListLeftModal.present()
  }
  logout() {
    this.backEventSub.unsubscribe()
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
          this.nav.navigateBack(['server'])
        } else {
          // todo: 重新订阅，换个优雅的写法
          this.backEventSub = this.appService.backEvent.subscribe(event => {
            this.zone.run(() => {
              this.logout()
            })
          })
        }
      })
  }
}

const enterAnimation = (el) => {
  const wrapper = createAnimation()
    .addElement(el.querySelector('.modal-wrapper')!)
    .beforeStyles({ transform: 'translateX(-90%)', opacity: 1 })
    .fromTo('transform', 'translateX(-90%)', 'translateX(0)')
  return createAnimation().addElement(el).easing('ease').duration(200).addAnimation(wrapper)
}
const leaveAnimation = (el) => {
  const wrapper = createAnimation()
    .addElement(el.querySelector('.modal-wrapper')!)
    .beforeStyles({ transform: 'translateX(0)', opacity: 1 })
    .fromTo('opacity', 1, 0)
  return createAnimation().addElement(el).easing('ease').duration(400).addAnimation(wrapper)
}
