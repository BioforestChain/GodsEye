import { Component } from '@angular/core'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { Api } from '@app/app.api'
import { SnackBar } from '@helpers/snackbar'
import { AppService } from '@app/app.service'
import { LoadingController } from '@ionic/angular'

@Component({
  selector: 'node-list-identity',
  templateUrl: 'node-list-identity.html',
})
export class NodeListIdentity {

  chainInfo = this.appService.getChainInfo()
  constructor(
    private api: Api,
    private snackBar: SnackBar,
    private appService: AppService,
    private loadingController: LoadingController
  ) {}

  @asyncLoadingGenerator()
  async reload() {
  }
}
