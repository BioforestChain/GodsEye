import { Component, Input, OnInit } from '@angular/core'
import { ModalController, LoadingController } from '@ionic/angular'
import { AppService } from '@app/app.service'
import { Api } from '@app/app.api'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { SnackBar } from '@helpers/snackbar'
import './node-da-query-transaction-detail.scss'

@Component({
  selector: 'node-da-query-transaction-detail',
  templateUrl: 'node-da-query-transaction-detail.html',
})
export class NodeDaQueryTransactionDetail implements OnInit {
  @asyncLoadingGenerator()
  async ngOnInit() {
    const { gensisBlockSignature, signature } = this
    const res = await this.api.daGetSourceTransaction({ gensisBlockSignature: gensisBlockSignature, signature })
    if (res.code === 0) {
      this.data = res.data
    } else {
      this.snackBar.error(`r_${res.code}`)
      this.back()
    }
  }
  writeToClipboard(content, tip) {
    navigator.clipboard.writeText(content)
    this.snackBar.success(tip)
  }
  data
  gensisBlockSignature = this.appService.getChainInfo().gensisBlockSignature
  constructor(
    private api: Api,
    private modal: ModalController,
    private appService: AppService,
    private snackBar: SnackBar,
    private loadingController: LoadingController) {}
  @Input() signature
  back() {
    this.modal.dismiss(null)
  }
}
