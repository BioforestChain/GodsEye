import { Component, NgZone, ViewChild } from '@angular/core'
import './node-shutdown.scss'
import { Api } from '@app/app.api'
import { AppService } from '@app/app.service'
import { SnackBar } from '@helpers/snackbar'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { LoadingController, ViewWillEnter, ViewWillLeave, NavController } from '@ionic/angular'
import { NodeService } from '@pages/_node/node.service'
import { Subscription } from 'rxjs'
import { NODE_LIST_TYPE } from '@helpers/constants'
import { Confirm } from '@helpers/confirm'
import { cryptoSha256 } from '@helpers/utils'
import { enterLeaveAnimation } from '@helpers/animations'

@Component({
  selector: 'node-shutdown',
  templateUrl: 'node-shutdown.html',
  animations: [enterLeaveAnimation],
})
export class NodeShutdown implements ViewWillEnter, ViewWillLeave {
  @ViewChild('selectionList') selectionList
  nodeList
  step: 1 | 2 | 3 = 1 // 1： 选择； 2：填表； 3：请求结果
  selectedList: string[]
  result /* = {
    successCount: 1,
    failCount: 1,
    succInfo: [], //多半沒有,暫時無視
    failInfo: [{
      code: 'BFT_MOB_BUS_MODULES_SYSTEM_1841',
      hostname: '192.168.110.126',
      message: 'errorCode: 1841',
      uuid: '00:50:56:ab:5e:90_156_blockChain-systemInfo_1597228461336',
    }],
  }*/
  get viewResultListPage() {
    return this.step === 3
  }
  nodeListSub: Subscription
  backEventSub: Subscription
  loading = false
  constructor(
    private api: Api,
    private nav: NavController,
    private appService: AppService,
    private snackBar: SnackBar,
    private nodeService: NodeService,
    private confirm: Confirm,
    private zone: NgZone,
    private loadingController: LoadingController
  ) {}
  async ionViewWillEnter() {
    this.backEventSub = this.appService.backEvent.subscribe((event) => {
      event.detail.register(10, (next) => {
        this.zone.run(() => {
          this.back()
        })
      })
    })
    this.nodeListSub = this.nodeService.nodeListObservable.subscribe((nodeList) => {
      this.nodeList = nodeList.filter((item) => item.hasAuth === true)
    })
  }
  ionViewWillLeave() {
    if (this.backEventSub) this.backEventSub.unsubscribe()
    if (this.nodeListSub) this.nodeListSub.unsubscribe()
  }
  get selectAll() {
    try {
      if (this.selectionList.selectedOptions.selected.length === this.nodeList.length && this.nodeList.length !== 0) {
        return 'checked'
      }
    } catch (e) {
      return 'unchecked'
    }
    return 'unchecked'
  }
  setSelectAll() {
    if (this.selectionList.selectedOptions.selected.length === this.nodeList.length) {
      this.selectionList.deselectAll()
    } else {
      this.selectionList.selectAll()
    }
  }
  confirmSelect() {
    const sub = this.confirm
      .open({
        type: 'regular',
        btn1: '取消',
        btn2: '确定',
        title: '关闭节点',
        content: '确定关闭节点？',
      })
      .afterClosed()
      .subscribe((res) => {
        sub.unsubscribe()
        if (res) {
          const sub2 = this.confirm
            .open({
              type: 'regular',
              btn1: '取消',
              btn2: '确定',
              title: '关闭节点',
              content: '请注意关闭之后无法通过上帝之眼再次启动节点',
            })
            .afterClosed()
            .subscribe((res) => {
              sub2.unsubscribe()
              if (res) {
                this.shutdown()
              }
            })
        }
      })
  }
  async shutdown() {
    this.loading = true
    this.selectedList = this.selectionList.selectedOptions.selected.map((item) => item.value)
    const data = {}
    for (const item of this.selectedList) {
      const node = await this.nodeService.getDbNode(item)
      if (node) {
        data[item] = await cryptoSha256(node.password)
      }
    }
    const res = await this.api.batchNodeClose({ gensisBlockSignature: this.appService.getChainInfo().gensisBlockSignature, data })
    this.loading = false
    if (res.code === 0) {
      this.result = res.data
      this.step = 2
      this.selectionList = []
      this.nodeService.updateNodeList()
    } else {
      this.snackBar.error(`r_${res.code}`)
    }
  }
  showFail() {
    if (this.result.failCount > 0) this.step = 3
  }
  back() {
    if (this.step === 3) {
      this.step = 2
    } else {
      this.nav.navigateBack(['node', 'list'])
    }
  }
}
