import { AfterViewInit, Component, OnDestroy, OnInit, ViewChild, ViewChildren } from '@angular/core'
import './node-list.scss'
import { ViewWillEnter, ViewWillLeave, NavController, LoadingController } from '@ionic/angular'
import { debounceTime } from 'rxjs/operators'
import { Subscription } from 'rxjs'
import { AppService } from '@app/app.service'
import { Api } from '@app/app.api'
import { NODE_LIST_TYPE } from '@helpers/constants'
import { NodeService, NodeDetail } from '@pages/_node/node.service'
import { SnackBar } from '@helpers/snackbar'
import { Confirm } from '@helpers/confirm'
import { asyncLoadingGenerator } from '@helpers/decorators'
import moment from 'moment'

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
  nodeListAll: NodeDetail[] = []
  nodeListClose: NodeDetail[] = []
  nodeListOpen: NodeDetail[] = []
  nodeListInvalid: NodeDetail[] = []
  nodeListNoIdentity: NodeDetail[] = []
  nodeListNoBindIdentity: NodeDetail[] = []
  nodeListUpdate: NodeDetail[] = []
  nodeListMy: NodeDetail[] = []
  packageTypes = ['unknown', 'PC节点', '移动节点']
  versionTypes = ['unknown', '正式版', '尝鲜版']
  versionList = []
  osDisplay = { win32: 'Windows', linux: 'Linux' }
  userIsSuperAdmin = this.appService.userIsSuperAdmin
  goVersionDetail(v) {
    this.nav.navigateForward(['node', 'node-version-detail', 'view', v.version, v.os])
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
          const res = await this.api.deleteVersion({ id: v.id })
          if (res.code === 0) {
            this.snackBar.success(`删除成功`)
            this.versionList = await this.nodeService.updateVersionList(true)
          } else {
            this.snackBar.error(`r_${res.code}`)
          }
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
    private loadingController: LoadingController
  ) {}
  ngOnInit() {}
  async ionViewWillEnter() {
    this.versionList = this.nodeService.versionList
    this.nodeListSub = this.nodeService.nodeListObservable.subscribe(async _nodeList => {
      const nodeList = _nodeList.sort((a, b) => {
        const da = moment(a.createdAt)
          .toDate()
          .getTime()
        const db = moment(b.createdAt)
          .toDate()
          .getTime()
        if (da === db) {
          return 0
        } else {
          return da > db ? 1 : -1
        }
      })
      // 其实我也不知道这段怎么跑的 = =
      this.nodeListAll = nodeList.sort((a, b) => {
        if (a.status === NODE_LIST_TYPE.OPEN) return -1
        if (b.status === NODE_LIST_TYPE.CLOSED) return -1
        if (b.status === NODE_LIST_TYPE.NOT_MATCH) return -1
        return 1
      })
      this.nodeListClose = nodeList.filter(item => item.status === NODE_LIST_TYPE.CLOSED)
      this.nodeListOpen = nodeList.filter(item => item.status === NODE_LIST_TYPE.OPEN)
      this.nodeListInvalid = nodeList.filter(item => item.status === NODE_LIST_TYPE.INVALID || item.hasAuth === false)
      this.nodeListNoIdentity = this.nodeListOpen.filter(item => {
        return (
          item.bindIdentityStatus === NODE_LIST_TYPE.NOT_BIND_IDENTITY &&
          item.identityStatus === NODE_LIST_TYPE.NOT_IDENTITY &&
          item.creator === this.userInfo.uid
        )
      })
      this.nodeListNoBindIdentity = this.nodeListOpen.filter(item => {
        return item.bindIdentityStatus === NODE_LIST_TYPE.NOT_BIND_IDENTITY && item.identityStatus !== NODE_LIST_TYPE.NOT_IDENTITY
      })
      this.nodeListMy = nodeList.filter(item => item.creator === this.userInfo.uid)
      this.nodeListUpdate = nodeList.filter(item => item.hasUpdate)
    })
  }
  async selectedTabChange(event) {
    // 有动画延迟
    if (event.index === 0) {
      setTimeout(() => {
        this.onContentScroll()
      }, 500)
    }
    if (event.index === 1) {
      this.versionList = await this.nodeService.updateVersionList(true)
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
        this.versionList = await this.nodeService.updateVersionList(true)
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
    if (this.nodeListSub) this.nodeListSub.unsubscribe()
  }
  daStatus: 1 | 2 | 3 | 4 | 5 // 1未导入 2导入中 3导入完成 4可更新 5无可用数据库
  daHeight: null | number = null
  daDetail
  @asyncLoadingGenerator()
  async daReload() {
    const heightRes = await this.api.daGetChainHeight({ gensisBlockSignature: this.chainInfo.gensisBlockSignature })
    if (heightRes.code === 0) {
      if (heightRes.data) {
        this.daHeight = heightRes.data
      } else {
        this.daHeight = null
      }
    } else {
      this.snackBar.error(`r_${heightRes.code}`)
    }

    const res = await this.api.daGet({ gensisBlockSignature: this.chainInfo.gensisBlockSignature })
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
    const res = await this.api.daImport({ gensisBlockSignature: this.chainInfo.gensisBlockSignature })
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
      const res = await this.api.daGet({ gensisBlockSignature: this.chainInfo.gensisBlockSignature })
      if (res.data) {
        this.daDetail = res.data
        this.daStatus = 4
      }
    }, 5000)
  }

  ngAfterViewInit() {
    // TODO: 这里会导致在滑动过程中二级悬挂header闪烁，增加debounceTime可能会体验好一些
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
      let content = '抱歉，连接中、已关闭和失效节点无法查看详情。'
      if (item.status === 11) content = '该节点不属于当前链，请将节点添加至其他链重试。'
      const d = this.confirm
        .open({
          type: 'regular',
          btn2: '确定',
          title: '提示',
          showClose: true,
          content,
        })
        .afterClosed()
        .subscribe(x => {
          d.unsubscribe()
        })
    } else {
      this.nav.navigateForward(['node', 'detail', item._id])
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
