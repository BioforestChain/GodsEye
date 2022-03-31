import { Component, ViewChild } from '@angular/core'
import './node-update-service.scss'
import { Api } from '@app/app.api'
import { AppService } from '@app/app.service'
import { SnackBar } from '@helpers/snackbar'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { LoadingController, ViewWillEnter, ViewWillLeave, NavController, ModalController } from '@ionic/angular'
import { NodeDetail, NodeService } from '@pages/_node/node.service'
import { Subscription } from 'rxjs'
import { NODE_LIST_TYPE } from '@helpers/constants'
import { Confirm } from '@helpers/confirm'
import { ResultPage } from '@components/result-page/result-page'
import { ESTORAGE, getSessionStorage } from '@helpers/storage'

interface State extends NodeDetail {
  updateServiceVersion: string
}

@Component({
  selector: 'node-update-service',
  templateUrl: 'node-update-service.html',
})
export class NodeUpdateService implements ViewWillEnter, ViewWillLeave {
  @ViewChild('selectionList') selectionList
  nodeList
  nodeListWithUpdateServiceVersion: State[] = []
  resultModal
  selectedList
  result
  gensisBlockSignature = this.appService.getChainInfo().gensisBlockSignature
  nodeListSub: Subscription
  loading = false
  constructor(
    private api: Api,
    private nav: NavController,
    private appService: AppService,
    private snackBar: SnackBar,
    private nodeService: NodeService,
    private confirm: Confirm,
    private modal: ModalController,
    private loadingController: LoadingController
  ) {}
  async ionViewWillEnter() {
    this.nodeListSub = this.nodeService.nodeListObservable.subscribe((nodeList) => {
      this.nodeList = nodeList.filter((item) => item.status === NODE_LIST_TYPE.OPEN)
      this.reload()
    })
  }
  async reload() {
    if (this.nodeList && this.nodeList.length > 0) {
      const data = {}
      this.nodeList.forEach((x) => {
        if (x.password) {
          data[x.hostname] = x.password
        }
      })
      this.loading = true
      let res = null;
      const permissions:IInterfaceNames = getSessionStorage(ESTORAGE.interfaceNames);
      if (permissions.GET_UPGRADE_VERSION) {
        res = await this.api.getUpdateSericeVersion({ data, gensisBlockSignature: this.gensisBlockSignature })
      }
      if (res.code === 0) {
        this.nodeListWithUpdateServiceVersion = []
        this.nodeList.forEach((m) => {
          const n = res.data.successInfo.find((x) => m.hostname === x.hostname)
          if (n) {
            if (n.data.needUpgrade === undefined || n.data.needUpgrade === true) {
              this.nodeListWithUpdateServiceVersion.push({ ...m, updateServiceVersion: n.data.version })
            }
          }
        })
      } else {
        this.snackBar.error(`r_${res.code}`)
      }
      this.loading = false
    }
  }
  ionViewWillLeave() {
    if (this.nodeListSub) this.nodeListSub.unsubscribe()
    if (this.resultModal) this.resultModal.dismiss()
  }
  get selectAll() {
    try {
      if (
        this.selectionList.selectedOptions.selected.length === this.nodeListWithUpdateServiceVersion.length &&
        this.nodeListWithUpdateServiceVersion.length !== 0
      ) {
        return 'checked'
      }
    } catch (e) {
      return 'unchecked'
    }
    return 'unchecked'
  }
  setSelectAll() {
    if (this.selectionList.selectedOptions.selected.length === this.nodeListWithUpdateServiceVersion.length) {
      this.selectionList.deselectAll()
    } else {
      this.selectionList.selectAll()
    }
  }
  async confirmSelect() {
    this.loading = true
    this.selectedList = this.selectionList.selectedOptions.selected.map((item) => item.value)
    const data = {}
    this.selectedList.forEach((x) => {
      data[x.hostname] = x.password
    })
    try {
      const res = await this.api.batchUpdateUpgradeService({
        gensisBlockSignature: this.appService.getChainInfo().gensisBlockSignature,
        data,
      })
      this.loading = false
      if (res.code === 0) {
        this.result = res.data
        // 展示结果
        this.showResult()
        this.selectionList = []
        this.nodeService.updateNodeList()
      } else {
        this.snackBar.error(`r_${res.code}`)
      }
    } catch (e) {
      this.loading = false
    }
  }
  async showResult() {
    this.resultModal = await this.modal.create({
      component: ResultPage,
      componentProps: { result: this.result, type: 2 },
    })
    await this.resultModal.present()
  }
  back() {
    this.nav.back()
  }
}
