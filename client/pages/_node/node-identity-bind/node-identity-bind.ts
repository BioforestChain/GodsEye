import { Component,  ViewChild } from '@angular/core'
import './node-identity-bind.scss'
import { LoadingController, ViewWillEnter, ViewWillLeave, NavController } from '@ionic/angular'
import { Subscription } from 'rxjs'
import { AppService } from '@app/app.service'
import { Api } from '@app/app.api'
import { NodeService } from '@pages/_node/node.service'
import { SnackBar } from '@helpers/snackbar'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { NODE_LIST_TYPE } from '@helpers/constants'
import { enterLeaveAnimation } from '@helpers/animations'
import { hwKeyInterceptor } from '@helpers/utils'


@Component({
  selector: 'node-identity-bind',
  templateUrl: 'node-identity-bind.html',
  animations:[enterLeaveAnimation]
})
export class NodeIdentityBind implements ViewWillEnter, ViewWillLeave {
  @ViewChild('selectionList') selectionList
  nodeListSub: Subscription
  nodeList
  selectedList: string[]
  result
  step: 1 | 2 | 3 = 1
  constructor(
    private api: Api,
    private nav: NavController,
    private appService: AppService,
    private snackBar: SnackBar,
    private nodeService: NodeService,
    private loadingController: LoadingController
  ) {
  }
  get viewResultListPage(){
    return this.step===3
  }
  @asyncLoadingGenerator()
  async ionViewWillEnter() {
    hwKeyInterceptor.setOnBackButtonEventHandler(this.back.bind(this))
    this.nodeListSub = this.nodeService.nodeListObservable.subscribe(async nodeList => {
      this.nodeList = nodeList.filter(item => {
        return (item.status === NODE_LIST_TYPE.OPEN) &&
          (item.bindIdentityStatus === NODE_LIST_TYPE.NOT_BIND_IDENTITY) &&
          (item.identityStatus !== NODE_LIST_TYPE.NOT_IDENTITY)
      })
    })
  }
  ionViewWillLeave() {
    hwKeyInterceptor.setOnBackButtonEventHandler(null)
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
  @asyncLoadingGenerator()
  async confirmSelect() {
    this.selectedList = this.selectionList.selectedOptions.selected.map(item => item.value)
    const res = await this.api.batchBindNodeIdentity({ gensisBlockSignature: this.appService.getChainInfo().gensisBlockSignature, hostnames: this.selectedList })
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
