import { AfterViewInit, Component, OnDestroy, OnInit, ViewChild, ViewChildren } from '@angular/core'
import './node-list.scss'
import { ViewWillEnter, ViewWillLeave, NavController, LoadingController } from '@ionic/angular'
import { debounceTime } from 'rxjs/operators'
import { Subscription } from 'rxjs'
import { AppService } from '@app/app.service'
import { Api } from '@app/app.api'
import { NODE_LIST_TYPE } from '@helpers/constants'
import { NodeService } from '@pages/_node/node.service'
import { SnackBar } from '@helpers/snackbar'
import { Confirm } from '@helpers/confirm'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { NodeUpdateHelper } from '../node-update-helper'

@Component({
  selector: 'node-list',
  templateUrl: 'node-list.html',
})
export class NodeList implements OnInit, ViewWillEnter, ViewWillLeave, AfterViewInit, OnDestroy {
  @ViewChild('header') header
  @ViewChild('scrollContent') scrollContent
  @ViewChild('stickyMenu') stickyMenu
  @ViewChild('menu') menu
  @ViewChild('listHeader') listHeader
  @ViewChild('listBody') listBody
  @ViewChild('tabGroup') tabGroup
  showStickMenu = false
  fixListHeader = false
  nodeListAll = []
  nodeListClose = []
  nodeListOpen = []
  nodeListInvalid = []
  nodeListNoIdentity = []
  nodeListNoBindIdentity = []
  nodeListUpdate = []
  nodeListMy = []
  checkedForUpdate = false
  packageTypes = ['unknown', 'PC节点', '移动节点']
  versionTypes = ['unknown', '正式版', '尝鲜版']
  versionList = []
  userIsSuperAdmin = this.appService.userIsSuperAdmin
  goVersionDetail(v) {
    if (!this.userIsSuperAdmin) {
      this.nav.navigateForward(['node', 'node-version-detail', 'view', v.version, v.os])
    }
  }
  @ViewChildren('slides') slides
  slidesActiveAny(i) {
    this.slides.forEach((item, index) => {
      if (i === index) return
      item.slideTo(0)
    })
  }
  @asyncLoadingGenerator()
  async deleteVersion(v) {
    this.confirm
      .open({
        type: 'regular',
        title: '删除链版本',
        content: '确定删除该链版本吗？',
        btn1: '取消',
        btn2: '确定',
      })
      .afterClosed()
      .subscribe(async x => {
        if (x) {
          await this.api.deleteVersion({ id: v.id })
          await this.reloadVersionList()
        }
      })
  }
  nodeListActive: 1 | 2 | 3 = 1
  scrollSub: Subscription
  nodeListSub: Subscription
  chainInfo = this.appService.getChainInfo()
  userInfo = this.appService.getUserInfo()
  constructor(
    private api: Api,
    private snackBar: SnackBar,
    private appService: AppService,
    private nav: NavController,
    private nodeService: NodeService,
    private confirm: Confirm,
    private nodeUpdateHelper: NodeUpdateHelper,
    private loadingController: LoadingController
  ) {}
  ngOnInit() {}
  ionViewWillEnter() {
    this.nodeListSub = this.nodeService.nodeListObservable.subscribe(async nodeList => {
      this.nodeListAll = nodeList.sort((a, b) => {
        if (a.status === NODE_LIST_TYPE.OPEN) return -1
        if (b.status === NODE_LIST_TYPE.CLOSED) return -1
        return 1
      })
      this.nodeListClose = nodeList.filter(item => item.status === NODE_LIST_TYPE.CLOSED)
      this.nodeListOpen = nodeList.filter(item => item.status === NODE_LIST_TYPE.OPEN)
      this.nodeListInvalid = nodeList.filter(item => item.status === NODE_LIST_TYPE.INVALID)
      this.nodeListNoIdentity = this.nodeListOpen.filter(item => {
        return item.bindIdentityStatus === NODE_LIST_TYPE.NOT_BIND_IDENTITY && item.identityStatus === NODE_LIST_TYPE.NOT_IDENTITY
      })
      this.nodeListNoBindIdentity = this.nodeListOpen.filter(item => {
        return item.bindIdentityStatus === NODE_LIST_TYPE.NOT_BIND_IDENTITY && item.identityStatus !== NODE_LIST_TYPE.NOT_IDENTITY
      })
      this.nodeListMy = nodeList.filter(item=>item.creator===this.userInfo.uid)
      if (!this.checkedForUpdate) {
        const nodeListUpdate = []
        this.nodeListAll
          .filter(item => item.status === NODE_LIST_TYPE.OPEN)
          .forEach(async x => {
            const { channel } = await this.nodeUpdateHelper.checkStatus(x)
            const info = await this.nodeUpdateHelper.checkForUpdate(channel, x)
            if (info) {
              nodeListUpdate.push(x)
            }
            this.nodeUpdateHelper.close(channel)
          })
        this.nodeListUpdate = nodeListUpdate
        this.checkedForUpdate = true
      }
    })
    if (this.tabGroup.selectedIndex === 1) {
      this.reloadVersionList()
    }
  }
  selectedTabChange(event) {
    // 有动画延迟
    if (event.index === 0) {
      setTimeout(() => {
        this.onContentScroll()
      }, 500)
    }
    if (event.index === 1) {
      this.reloadVersionList()
    }
    if (event.index == 2) {
      this.daReload()
    }
  }
  async reloadNodes(event) {
    try {
      if (this.tabGroup.selectedIndex === 0) {
        await this.nodeService.updateNodeList()
      }
      if (this.tabGroup.selectedIndex === 1) {
        this.reloadVersionList()
      }
      if (this.tabGroup.selectedIndex == 2) {
        this.daReload()
      }
    } finally {
      event.target.complete()
    }
  }
  ionViewWillLeave() {
    this.versionList = []
    this.checkedForUpdate = false
    if (this.nodeListSub) this.nodeListSub.unsubscribe()
  }
  @asyncLoadingGenerator()
  async reloadVersionList() {
    const res = await this.api.getVersionList({ offset: 0, limit: 50 })
    if (res.code === 0) {
      this.versionList = res.data.infos
    } else {
      this.snackBar.error(`r_${res.code}`)
    }
  }
  daStatus: 1 | 2 | 3 | 4 | 5 // 1未导入 2导入中 3导入完成 4可更新 5无可用数据库
  daHeight: null | number = null
  daDetail
  @asyncLoadingGenerator()
  async daReload() {
    const heightRes = await this.api.daGetChainHeight({ magic: this.chainInfo.magic })
    if (heightRes.code === 0) {
      if (heightRes.data) {
        this.daHeight = heightRes.data
      } else {
        this.daHeight = null
      }
    } else {
      this.snackBar.error(`r_${heightRes.code}`)
    }

    const res = await this.api.daGet({ magic: this.chainInfo.magic })
    if (res.code === 0) {
      if (res.data) {
        this.daDetail = res.data
        if (this.daHeight) {
          this.daStatus = 4
        } else {
          this.daStatus = 1
        }
      } else {
        this.daDetail = null
        if (this.daHeight) {
          this.daStatus = 3
        } else {
          this.daStatus = 5
        }
      }
    } else {
      this.snackBar.error(`r_${res.code}`)
    }
    console.log(`da status =  ${this.daStatus}`)
  }
  @asyncLoadingGenerator()
  async daImport() {
    const res = await this.api.daImport({ magic: this.chainInfo.magic })
    if (res.code === 0) {
      this.startPollingDaStatus()
      this.daStatus = 2
    } else {
      this.snackBar.error(`r_${res.code}`)
    }
  }
  startPollingDaStatus() {
    // todo: 开始轮询数据库导入状态
    setTimeout(async () => {
      this.daStatus = 3
      // 查一下是否可更新
      const res = await this.api.daGet({ magic: this.chainInfo.magic })
      if (res.data) {
        this.daDetail = res.data
        this.daStatus = 4
      }
    }, 5000)
  }

  ngAfterViewInit() {
    this.scrollSub = this.scrollContent.ionScroll.pipe(debounceTime(10)).subscribe(this.onContentScroll.bind(this))
  }
  onContentScroll() {
    if (this.tabGroup.selectedIndex) {
      this.showStickMenu = false
      this.fixListHeader = false
      return
    }
    // console.log(res)
    const menuRect = this.menu.nativeElement.getBoundingClientRect()
    const headerHeight = this.header.el.offsetHeight
    // console.log(headerHeight)
    if (menuRect.top + menuRect.height <= headerHeight) {
      this.showStickMenu = true
    } else {
      this.showStickMenu = false
    }
    const listHeaderRect = this.listHeader.nativeElement.getBoundingClientRect()
    const listBody = this.listBody.nativeElement.getBoundingClientRect()
    // console.log(listHeaderRect)
    if (this.fixListHeader === true) {
      if (listBody.top + listHeaderRect.height > headerHeight) {
        this.fixListHeader = false
      }
    } else {
      if (listHeaderRect.top <= headerHeight) {
        this.fixListHeader = true
      }
    }
    // console.log(menuRect)
  }
  toTop() {
    this.scrollContent.scrollToTop(200)
  }
  gotoDetail(item) {
    if (item.status !== 1) {
      const d = this.confirm
        .open({
          type: 'regular',
          btn2: '确定',
          title: '提示',
          showClose: true,
          content: '抱歉，已关闭节点或者失效节点无法查看详情',
        })
        .afterClosed()
        .subscribe(x => {
          d.unsubscribe()
        })
    } else {
      this.nav.navigateForward(['node', 'detail', item.hostname])
    }
  }
  ngOnDestroy() {
    if (this.scrollSub) this.scrollSub.unsubscribe()
  }
  getDelayStatus(d: number) {
    if (d < 500) return 'low'
    else if (d >= 500 && d < 3000) return 'medium'
    if (d > 300) return 'high'
    return 'low'
  }
}
