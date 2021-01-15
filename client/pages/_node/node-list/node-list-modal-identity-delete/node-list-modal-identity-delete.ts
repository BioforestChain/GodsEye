import { Component, Input, ViewChild } from '@angular/core'
import { Api } from '@app/app.api'
import { AppService } from '@app/app.service'
import { SnackBar } from '@helpers/snackbar'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { LoadingController, ModalController, NavController } from '@ionic/angular'
import { NodeService } from '@pages/_node/node.service'
import { Confirm } from '@helpers/confirm'

@Component({
  selector: 'node-list-modal-identity-delete',
  templateUrl: 'node-list-modal-identity-delete.html',
})
export class NodeListModalIdentityDelete {
  @ViewChild('selectionList') selectionList
  @Input() identityList = []
  selectedList
  chainInfo = this.appService.getChainInfo()
  loading = false
  constructor(
    private api: Api,
    private nav: NavController,
    private appService: AppService,
    private snackBar: SnackBar,
    private nodeService: NodeService,
    private confirm: Confirm,
    private modal: ModalController,
    private loadingController: LoadingController,
  ) {
  }

  get selectAll() {
    try {
      if (this.selectionList.selectedOptions.selected.length === this.identityList.length && this.identityList.length !== 0) {
        return 'checked'
      }
    } catch (e) {
      return 'unchecked'
    }
    return 'unchecked'
  }

  setSelectAll() {
    if (this.selectionList.selectedOptions.selected.length === this.identityList.length) {
      this.selectionList.deselectAll()
    } else {
      this.selectionList.selectAll()
    }
  }

  confirmSelect() {
    const sub = this.confirm.open({
      type: 'regular',
      btn1: '取消',
      btn2: '确定',
      title: '删除身份',
      content: '确定删除身份？',
    }).afterClosed().subscribe(res => {
      sub.unsubscribe()
      if (res) this.toDelete()
    })
  }
  
  async toDelete() {
    this.loading = true
    this.selectedList = this.selectionList.selectedOptions.selected.map(item => item.value)
    const res = await this.api.batchDeleteNodeIdentity({ gensisBlockSignature: this.chainInfo.gensisBlockSignature, ids: this.selectedList.map(item => item._id) })
    this.loading = false
    if (res.code === 0) {
      this.snackBar.success(`删除成功`)
      this.back(true)
    } else {
      this.snackBar.error(`r_${res.code}`)
    }
  }
  back(reload = false) {
    this.modal.dismiss(reload)
  }
}
