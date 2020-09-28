import { Component, Input, OnDestroy, OnInit } from '@angular/core'
import { ViewWillEnter, ModalController, LoadingController } from '@ionic/angular'
import { AppService } from '@app/app.service'
import { Api } from '@app/app.api'
import { asyncLoadingGenerator } from '@helpers/decorators'
import './node-da-query-transaction-detail.scss'
import { NodeService } from '@pages/_node/node.service'
@Component({
  selector: 'node-da-query-transaction-detail',
  templateUrl: 'node-da-query-transaction-detail.html',
})
export class NodeDaQueryTransactionDetail implements OnInit, OnDestroy {
  @asyncLoadingGenerator()
  async ngOnInit() {
    const { magic, signature } = this
    const res = await this.api.daGetSourceTransaction({ magic, signature })
    this.data = res.data
  }
  ngOnDestroy() {

  }
  data
  magic = this.appService.getChainInfo().magic
  constructor(
    private api: Api,
    private modal: ModalController,
    private appService: AppService,
    private loadingController: LoadingController) {}
  @Input() signature
  back() {
    this.modal.dismiss(null)
  }
}
