import { Component, Input, NgZone, OnDestroy, OnInit, ViewChild } from '@angular/core'
import { LoadingController, ModalController } from '@ionic/angular'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { NODE_LIST_TYPE } from '@helpers/constants'
import { Subscription } from 'rxjs'
import { NodeService } from '@pages/_node/node.service'
import { Api } from '@app/app.api'
import { SnackBar } from '@helpers/snackbar'
import { AppService, ChainInfo } from '@app/app.service'
import { enterLeaveAnimation } from '@helpers/animations'
import { transformConfigFromClient } from '@pages/_node/node-config.helper'

@Component({
  selector: 'modal-sync-config',
  templateUrl: 'modal-sync-config.html',
  animations:[enterLeaveAnimation]
})
export class ModalSyncConfig implements OnInit, OnDestroy {
  @Input() config
  @Input() host
  @ViewChild('selectionList') selectionList

  constructor(
    private modal: ModalController,
    private api: Api,
    private snackBar: SnackBar,
    private nodeService: NodeService,
    private appService: AppService,
    private zone: NgZone,
    private loadingController: LoadingController
  ) {
  }
  nodeList
  step: 1 | 2 | 3 = 1 // 1： 选择； 2：填表； 3：请求结果
  selectedList: string[]
  nodeListSub: Subscription
  backEventSub: Subscription
  chainInfo: ChainInfo = this.appService.getChainInfo()
  result
  get viewResultListPage(){
    return this.step === 3
  }
  async ngOnInit() {
    this.backEventSub = this.appService.backEvent.subscribe(event => {
      event.detail.register(10, next => {
        this.zone.run(() => {
          this.back()
        })
      })
    })
    this.nodeListSub = this.nodeService.nodeListObservable.subscribe(nodeList => {
      this.nodeList = nodeList.filter(item => {
        return item.status === NODE_LIST_TYPE.OPEN && item.hostname !== this.host
      })
    })
  }
  ngOnDestroy() {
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
  @asyncLoadingGenerator()
  async confirmSelect() {
    const config = transformConfigFromClient(this.config)
    this.selectedList = this.selectionList.selectedOptions.selected.map(item => item.value)
    const res = await this.api.setSystemConfig({ hostnames: this.selectedList, gensisBlockSignature: this.chainInfo.gensisBlockSignature, config })
    if (res.code === 0) {
      this.result = res.data
    } else {
      this.snackBar.error(`r_${res.code}`)
    }
    this.step = 2
  }
  showFail() {
    if (this.result.failCount > 0) this.step = 3
  }
  back() {
    if (this.step === 2) {
      this.result=null
      this.step = 1
    } else {
      this.modal.dismiss()
    }
  }
}
