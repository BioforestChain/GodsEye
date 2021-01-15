import { Component, Input, OnInit } from '@angular/core'
import { ModalController, LoadingController } from '@ionic/angular'
import { AppService } from '@app/app.service'
import { Api } from '@app/app.api'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { SnackBar } from '@helpers/snackbar'

@Component({
  selector: 'node-da-query-transaction-detail',
  templateUrl: 'node-da-query-transaction-detail.html',
})
export class NodeDaQueryTransactionDetail implements OnInit {
  @Input() signature
  @Input() isLocalDB
  constructor(
    private api: Api,
    private modal: ModalController,
    private appService: AppService,
    private snackBar: SnackBar,
    private loadingController: LoadingController
  ) {}
  loading = false
  async ngOnInit() {
    this.loading = true
    const res = await this.api.daGetSourceTransaction({ gensisBlockSignature: this.gensisBlockSignature, localDB: this.isLocalDB, signature: this.signature })
    this.loading = false
    if (res.code === 0) {
      this.data = res.data
    } else {
      this.snackBar.error(`r_${res.code}`)
      this.modal.dismiss()
    }
  }
  writeToClipboard(content, tip) {
    navigator.clipboard.writeText(content)
    this.snackBar.success(tip)
  }
  data
  gensisBlockSignature = this.appService.getChainInfo().gensisBlockSignature

  back() {
    this.modal.dismiss(null)
  }
}
