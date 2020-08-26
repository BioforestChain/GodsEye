import { Component, ViewChild } from '@angular/core'

import './node-batch-delete.scss'
import { Api } from '@app/app.api'
import { SnackBar } from '@helpers/snackbar'
import { AppService } from '@app/app.service'
import { LoadingController, ViewWillEnter, ViewWillLeave, NavController } from '@ionic/angular'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { NodeService } from '@pages/_node/node.service'
import { Subscription } from 'rxjs'
@Component({
  selector: 'node-batch-delete',
  templateUrl: 'node-batch-delete.html',
})
export class NodeBatchDelete implements ViewWillEnter, ViewWillLeave {
  @ViewChild('selectionList') selectionList
  nodeListAll
  selectedList: string[]
  nodeListSub: Subscription
  constructor(
    private api: Api,
    private nav: NavController,
    private appService: AppService,
    private snackBar: SnackBar,
    private nodeService: NodeService,
    private loadingController: LoadingController
  ) {
  }
  chainInfo = this.appService.getChainInfo()
  @asyncLoadingGenerator()
  async ionViewWillEnter() {
    this.nodeListSub = this.nodeService.nodeListObservable.subscribe(nodeList => {
      this.nodeListAll = nodeList
    })
  }
  ionViewWillLeave() {
    if (this.nodeListSub) this.nodeListSub.unsubscribe()
  }
  get selectAll() {
    try {
      if (this.selectionList.selectedOptions.selected.length === this.nodeListAll.length && this.nodeListAll.length !==0) {
        return 'checked'
      }
    } catch (e) {
      return 'unchecked'
    }
    return 'unchecked'
  }
  setSelectAll() {
    if (this.selectionList.selectedOptions.selected.length === this.nodeListAll.length) {
      this.selectionList.deselectAll()
    } else {
      this.selectionList.selectAll()
    }
  }
  @asyncLoadingGenerator()
  async confirmSelect() {
    this.selectedList = this.selectionList.selectedOptions.selected.map(item => item.value)
    const res = await this.api.batchDeleteNode({ magic: this.appService.getChainInfo().magic, hostnames: this.selectedList })
    if (res.code === 0) {
      this.snackBar.error(`删除成功`)
      this.nodeService.updateNodeList()
      this.nav.navigateBack(['node'])
    } else {
      this.snackBar.error(`r_${res.code}`)
    }
  }
}
