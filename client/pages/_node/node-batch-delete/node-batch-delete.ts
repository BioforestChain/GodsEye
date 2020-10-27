import { Component, ViewChild } from '@angular/core'

import './node-batch-delete.scss'
import { Api } from '@app/app.api'
import { SnackBar } from '@helpers/snackbar'
import { AppService } from '@app/app.service'
import { LoadingController, ViewWillEnter, ViewWillLeave, NavController } from '@ionic/angular'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { NodeService } from '@pages/_node/node.service'
import { Subscription } from 'rxjs'
import { Confirm } from '@helpers/confirm'
@Component({
  selector: 'node-batch-delete',
  templateUrl: 'node-batch-delete.html',
})
export class NodeBatchDelete implements ViewWillEnter, ViewWillLeave {
  @ViewChild('selectionList') selectionList
  nodeListAll
  selectedList: string[]
  nodeListSub: Subscription
  userInfo = this.appService.getUserInfo()
  userIsSuperAdmin = this.appService.userIsSuperAdmin
  constructor(
    private api: Api,
    private nav: NavController,
    private appService: AppService,
    private snackBar: SnackBar,
    private nodeService: NodeService,
    private confirm: Confirm,
    private loadingController: LoadingController
  ) {
  }
  chainInfo = this.appService.getChainInfo()
  @asyncLoadingGenerator()
  async ionViewWillEnter() {
    this.nodeListSub = this.nodeService.nodeListObservable.subscribe(nodeList => {
      if (this.userIsSuperAdmin) {
        this.nodeListAll = nodeList
      } else {
        this.nodeListAll = nodeList.filter(x=>x.creator === this.userInfo.uid)
      }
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
  private async doDeleteNodes(hostnames){
    const res = await this.api.batchDeleteNode({ gensisBlockSignature: this.appService.getChainInfo().gensisBlockSignature, hostnames })
    if (res.code === 0) {
      this.snackBar.success(`删除成功`)
      this.nodeService.updateNodeList()
      // 删了节点当然要把数据库的也删了
      for (const item of hostnames) {
        await this.nodeService.deleteDbNode(item)
      }
      setTimeout(() => this.nav.back(), 1000)
    } else {
      this.snackBar.error(`r_${res.code}`)
    }
  }

  async confirmSelect() {
    this.selectedList = this.selectionList.selectedOptions.selected.map(item => item.value)
    const sub = this.confirm
    .open({
      type: 'regular',
      btn1: '取消',
      btn2: '确定',
      title: '删除节点',
      content: '是否删除所选择的节点？',
    })
    .afterClosed()
    .subscribe(res => {
      sub.unsubscribe()
      if (res) this.doDeleteNodes(this.selectedList)
    })
  }
}
