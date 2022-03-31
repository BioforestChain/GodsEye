import { AfterViewInit, Component, Input, NgZone, OnDestroy, OnInit, ViewChild, ViewChildren } from '@angular/core'
import { ViewWillEnter, ViewWillLeave, NavController, LoadingController } from '@ionic/angular'
import { debounceTime } from 'rxjs/operators'
import { Subscription } from 'rxjs'
import { AppService } from '@app/app.service'
import { Api } from '@app/app.api'
import { AnimationDuration, NODE_LIST_TYPE } from '@helpers/constants'
import { NodeService, NodeDetail } from '@pages/_node/node.service'
import { SnackBar } from '@helpers/snackbar'
import { Confirm } from '@helpers/confirm'
import './node-list.scss'
import { parseDate } from '@helpers/utils'
import { ESTORAGE, getSessionStorage } from '@helpers/storage'

@Component({
  selector: 'node-list',
  templateUrl: 'node-list.html',
})
export class NodeList implements ViewWillEnter, ViewWillLeave, AfterViewInit, OnDestroy {
  animationDuration = AnimationDuration
  // 滚动相关的容器
  @ViewChild('header') header
  @ViewChild('scrollContent') scrollContent
  @ViewChild('stickyMenu') stickyMenu
  @ViewChild('menu') menu
  @ViewChild('listHeader') listHeader
  @ViewChildren('listBody') listBody
  @ViewChild('tabGroup') tabGroup
  // 子页面
  @ViewChild('nodeListStat') nodeListStat
  @ViewChild('nodeListIdentity') nodeListIdentity
  @ViewChild('nodeListVersion') nodeListVersion
  @ViewChild('nodeListDa') nodeListDa

  @ViewChild('addNodeBtn') addNodeBtn

  currentPage: 'node' | 'version' | 'identity' | 'none' = 'none'
  get fixedView() {
    if (this.currentPage === 'node') {
      return this.addNodeBtn
    } else if (this.currentPage === 'version') {
      return this.nodeListVersion.fixedView
    } else if (this.currentPage === 'identity') {
      if (this.nodeListIdentity.listActive === 0) {
        return this.nodeListIdentity.fixedViewDis
      } else if (this.nodeListIdentity.listActive === 1) {
        return this.nodeListIdentity.fixedView
      }
    }
    return null
  }

  showStickMenu = false
  fixListHeader = false
  nodeListAll: NodeDetail[] = []
  nodeListClose: NodeDetail[] = []
  nodeListOpen: NodeDetail[] = []
  nodeListInvalid: NodeDetail[] = []
  // nodeListNoIdentity: NodeDetail[] = []
  // nodeListNoBindIdentity: NodeDetail[] = []
  nodeListUpdate: NodeDetail[] = []
  nodeListUpdateService: NodeDetail[] = []
  nodeListMy: NodeDetail[] = []
  userIsSuperAdmin = this.appService.userIsSuperAdmin

  nodeListActive: 0 | 1 | 2 = 0
  scrollSub: Subscription
  nodeListSub: Subscription
  chainInfo = this.appService.getChainInfo()
  userInfo = this.appService.getUserInfo()
  backEventSub: Subscription
  // 语义化连接状态
  nodeStatus = {
    "连接中": 0,
    "已关闭": 2,
    "已失效": 10,
    "链不匹配": 11
  }
  get canRestartNode() {
    return this.appService.userIsOM || this.appService.userIsSuperAdmin
  }
  get canUpdateService() {
    return this.appService.userIsOM || this.appService.userIsSuperAdmin
  }
  constructor(
    private api: Api,
    private snackBar: SnackBar,
    private appService: AppService,
    private nav: NavController,
    private nodeService: NodeService,
    private confirm: Confirm,
    private zone: NgZone,
    private loadingController: LoadingController
  ) { }
  async ngOnInit() {
    await this.getUserPermissions();
  }
  ngAfterViewInit() {
    this.scrollSub = this.scrollContent.ionScroll.pipe(debounceTime(60)).subscribe(this.onContentScroll.bind(this))
  }
  ionViewWillLeave() {
    // 离开页面要释放资源
    // this.nodeListStat.destroyCharts()
    if (this.nodeListSub) this.nodeListSub.unsubscribe()
    // if (this.backEventSub) this.backEventSub.unsubscribe()
  }
  ngOnDestroy() {
    if (this.scrollSub) this.scrollSub.unsubscribe()
  }
  async ionViewWillEnter() {
    this.reload()
    // this.backEventSub = this.appService.backEvent.subscribe(event => {
    //   event.detail.register(10, next => {
    //     this.zone.run(() => {
    //       this.back({from:'backButton'})
    //     })
    //   })
    // })
    this.nodeListSub = this.nodeService.nodeListObservable.subscribe(async (_nodeList) => {
      const nodeList = _nodeList.sort((a, b) => {
        const da = parseDate(a.createdAt).getTime()
        const db = parseDate(b.createdAt).getTime()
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
      this.nodeListClose = nodeList.filter((item) => item.status === NODE_LIST_TYPE.CLOSED)
      this.nodeListOpen = nodeList.filter((item) => item.status === NODE_LIST_TYPE.OPEN)
      this.nodeListInvalid = nodeList.filter((item) => item.status === NODE_LIST_TYPE.INVALID || item.hasAuth === false)
      // this.nodeListNoIdentity = this.nodeListOpen.filter(item => {
      //   return (
      //     item.bindIdentityStatus === NODE_LIST_TYPE.NOT_BIND_IDENTITY &&
      //     item.identityStatus === NODE_LIST_TYPE.NOT_IDENTITY &&
      //     item.creator === this.userInfo.uid
      //   )
      // })
      // this.nodeListNoBindIdentity = this.nodeListOpen.filter(item => {
      //   return item.bindIdentityStatus === NODE_LIST_TYPE.NOT_BIND_IDENTITY && item.identityStatus !== NODE_LIST_TYPE.NOT_IDENTITY
      // })
      this.nodeListMy = nodeList.filter((item) => item.creator === this.userInfo.uid)
      this.nodeListUpdate = nodeList.filter((item) => item.hasUpdate)
      this.nodeListUpdateService = nodeList.filter((item) => item.hasServiceUpdate)
    })
  }
  back(options: { from: 'ui' | 'backButton' }) {
    // const fromBackButton = options.from === 'backButton'
    // if( fromBackButton ) {
    //   this.backEventSub.unsubscribe()
    // }
    const sub = this.confirm
      .open({
        type: 'regular',
        title: '返回链列表',
        content: '是否返回到链列表界面',
        btn1: 'cancel',
        btn2: 'confirm',
      })
      .afterClosed()
      .subscribe(async (res) => {
        sub.unsubscribe()
        if (res) {
          this.nav.navigateBack(['server', 'chain-list'], { replaceUrl: true })
        } else {
          // if( fromBackButton ) {
          //   // todo: 重新订阅，换个优雅的写法
          //   this.backEventSub = this.appService.backEvent.subscribe(event => {
          //     this.zone.run(() => {
          //       this.back({from:'backButton'})
          //     })
          //   })
          // }
        }
      })
  }
  async reload(event?) {
    this.currentPage = 'none'
    try {
      // console.log(this.tabGroup.selectedIndex, event)
      switch (this.tabGroup.selectedIndex) {
        // 运行情况
        // case 0: {
        //   await this.nodeListStat.reload()
        //   break;
        // }
        // 节点管理
        case 0: {
          this.currentPage = 'node'
          // 下拉刷新触发，其他时候均为主动触发
          if (event) {
            await this.nodeService.updateNodeList()
            setTimeout(() => {
              this.onContentScroll()
            }, 500)
          }
          break
        }
        // 身份管理
        case 1: {
          this.currentPage = 'identity'
          await this.nodeListIdentity.reload()
          break
        }
        // 版本管理
        case 2: {
          this.currentPage = 'version'
          await this.nodeListVersion.reload()
          break
        }
        // 数据分析
        case 3:
          await this.nodeListDa.reload()
          break
      }
    } finally {
      if (event) event.target.complete()
    }
  }
  onContentScroll() {
    if (this.currentPage !== 'node') {
      this.showStickMenu = false
      this.fixListHeader = false
      return
    }
    // console.log(res)
    const menuRect = this.menu.nativeElement.getBoundingClientRect()
    const headerHeight = this.header.el.offsetHeight
    // console.log(menuRect, headerHeight)
    if (menuRect.top + menuRect.height <= headerHeight) {
      this.showStickMenu = true
    } else {
      this.showStickMenu = false
    }
    const listHeaderRect = this.listHeader.nativeElement.getBoundingClientRect()
    const listBodyRect = this.listBody._results[this.nodeListActive].nativeElement.getBoundingClientRect()
    // console.log(listHeaderRect)
    if (this.fixListHeader === true) {
      if (listBodyRect.top + listHeaderRect.height > headerHeight) {
        this.fixListHeader = false
      }
    } else {
      if (listHeaderRect.top <= headerHeight) {
        this.fixListHeader = true
      }
    }
  }
  toTop() {
    this.scrollContent.scrollToTop(200)
  }
  gotoDetail(item) {
    if (item.status !== 1 && item.status !== 2) {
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
        .subscribe((x) => {
          d.unsubscribe()
        })
    } else {
      this.nav.navigateForward(['node', 'detail', item._id])
    }
  }
  getNgClassObject(item: NodeDetail) {
    if (!item) {
      return {}
    }
    // connecting is a class name
    let connecting = item.status !== 1 && item.status !== 2
    return {
      connecting,
    }
  }

  // 控制显示隐藏
  nodeTabShow: IInterfaceNames = {
    manage: false,
    identity: false,
    version: false,
    data: false,
  };
  /**
   * 获取用户的接口权限做动态控制
   * @returns userInterfacePermissions
   */
  getUserPermissions() {
    const premissions: [IuserPermissions] = getSessionStorage(ESTORAGE.userPermissions);
    if (!premissions) return;
    premissions.forEach(element => {
      // 如果有节点管理权限（type=1）则显示。
      if (this.nodeTabShow.manage === false && element.type === 1) {
        this.nodeTabShow.manage = true;
      }
      // 如果身份管理权限则显示。
      if (this.nodeTabShow.identity === false && /^\/node\/identity/.test(element.path)) {
        this.nodeTabShow.identity = true;
      }
      // 如果版本管理权限则显示。
      if (this.nodeTabShow.version === false && /^\/version/.test(element.path)) {
        this.nodeTabShow.version = true;
      }
      // 如果有数据分析权限（type=3）则显示。
      if (this.nodeTabShow.data === false && element.type === 3) {
        this.nodeTabShow.data = true;
      }
      // 这部分控制节点管理权限下面的节点按钮
      if (this.nodeTabShow[element.interfaceName] === undefined) {
        this.nodeTabShow[element.interfaceName] = true;
      }
    });
    sessionStorage.setItem(ESTORAGE.interfaceNames, JSON.stringify(this.nodeTabShow))
    return Promise.resolve();
  }
  /**
   * 
   * @param item 
   * @param amountEuler 
   * @returns reward
   */
  getAccumulativeReward(item, amountEuler) {
    return  item.accumulativeReward ? (item.accumulativeReward | amountEuler) : '--' ;
  }
}
