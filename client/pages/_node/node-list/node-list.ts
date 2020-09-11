import { AfterViewInit, Component, OnDestroy, OnInit, ViewChild } from '@angular/core'
import './node-list.scss'
import { ViewWillEnter, ViewWillLeave, NavController } from '@ionic/angular'
import { debounceTime } from 'rxjs/operators'
import { Subscription } from 'rxjs'
import { AppService } from '@app/app.service'
import { Api } from '@app/app.api'
import { NODE_LIST_TYPE } from '@helpers/constants'
import { NodeService } from '@pages/_node/node.service'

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
  showStickMenu = false
  fixListHeader = false
  nodeListAll
  nodeListClose = []
  nodeListOpen = []
  nodeListInvalid = []
  nodeListNoIdentity = []
  nodeListNoBindIdentity = []

  versionList = [
    { version: '1.0.2', time: '2020.02.02', appType: '移动节点', os: 'Windows', type: '尝鲜版', height: 2222 },
    { version: '1.0.3', time: '2020.02.02', appType: '移动节点', os: 'Windows', type: '尝鲜版', height: 4334 },
    { version: '1.0.4', time: '2020.02.02', appType: '移动节点', os: 'Windows', type: '尝鲜版', height: 4334 },
    { version: '1.0.5', time: '2020.02.02', appType: '移动节点', os: 'Windows', type: '尝鲜版', height: 4334 },
    { version: '1.0.6', time: '2020.02.02', appType: '移动节点', os: 'Windows', type: '尝鲜版', height: 4334 },
    { version: '1.0.7', time: '2020.02.02', appType: '移动节点', os: 'Windows', type: '尝鲜版', height: 4334 },
    { version: '1.0.8', time: '2020.02.02', appType: '移动节点', os: 'Windows', type: '尝鲜版', height: 4334 },
    { version: '1.0.9', time: '2020.02.02', appType: '移动节点', os: 'Windows', type: '尝鲜版', height: 4334 },
  ]
  goVersionDetail(v) {
    if (!this.appService.userIsSuperAdmin) {
      this.nav.navigateForward(['node', 'node-version-detail', 'view', v.version])
    }
  }
  deleteVersion(v) {}

  get noIdentityCount() {
    return this.nodeListOpen.filter(item => {
      return item.identityStatus === NODE_LIST_TYPE.NOT_IDENTITY
    }).length
  }
  get noBindIdentityCount() {
    console.log(this.nodeListOpen)
    const a = this.nodeListOpen.filter(item => {
      return item.bindIdentityStatus === NODE_LIST_TYPE.NOT_BIND_IDENTITY
    }).length
    console.log(a)
    return a
  }
  nodeListActive: 1 | 2 | 3 = 1
  scrollSub: Subscription
  nodeListSub: Subscription
  chainInfo = this.appService.getChainInfo()
  constructor(private api: Api, public appService: AppService, private nav: NavController, private nodeService: NodeService) {}
  ngOnInit() {}
  ionViewWillEnter() {
    this.nodeListSub = this.nodeService.nodeListObservable.subscribe(nodeList => {
      this.nodeListAll = nodeList
      this.nodeListClose = nodeList.filter(item => item.status === NODE_LIST_TYPE.CLOSED)
      this.nodeListOpen = nodeList.filter(item => item.status === NODE_LIST_TYPE.OPEN)
      this.nodeListInvalid = nodeList.filter(item => item.status === NODE_LIST_TYPE.INVALID)
      this.nodeListNoIdentity = this.nodeListOpen.filter(item => {
        return item.bindIdentityStatus === NODE_LIST_TYPE.NOT_BIND_IDENTITY && item.identityStatus === NODE_LIST_TYPE.NOT_IDENTITY
      })
      this.nodeListNoBindIdentity = this.nodeListOpen.filter(item => {
        return item.bindIdentityStatus === NODE_LIST_TYPE.NOT_BIND_IDENTITY && item.identityStatus !== NODE_LIST_TYPE.NOT_IDENTITY
      })
    })
  }
  async reloadNodes(event) {
    try {
      await this.nodeService.updateNodeList()
    } finally {
      event.target.complete()
    }
  }
  ionViewWillLeave() {
    if (this.nodeListSub) this.nodeListSub.unsubscribe()
  }
  selectedTabChange() {
    // 有动画延迟
    setTimeout(() => {
      this.onContentScroll()
    }, 500)
  }
  ngAfterViewInit() {
    this.scrollSub = this.scrollContent.ionScroll.pipe(debounceTime(10)).subscribe(this.onContentScroll.bind(this))
  }
  onContentScroll() {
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
      return
    }
    this.nav.navigateForward(['node', 'detail', item.hostname])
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
