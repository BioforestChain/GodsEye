import { Component, Input } from '@angular/core'
import { ViewWillEnter, ModalController, LoadingController } from '@ionic/angular'
import { AppService } from '@app/app.service'
import { Api } from '@app/app.api'
import { asyncLoadingGenerator } from '@helpers/decorators'
import './node-da-transaction-detail.scss'
@Component({
  selector: 'node-da-transaction-detail',
  templateUrl: 'node-da-transaction-detail.html',
})
export class ModalNodeDaTransactionDetail implements ViewWillEnter {
  @asyncLoadingGenerator()
  async ionViewWillEnter() {
    const { magic, signature } = this
    const res = await this.api.daGetSourceTransaction({ magic, signature })
    this.data = res.data
  }
  data
  magic = this.appService.getChainInfo().magic
  constructor(private appService: AppService, private api: Api, private modal: ModalController, private loadingController: LoadingController) {}
  @Input() signature
  back() {
    this.modal.dismiss(null)
  }
}
