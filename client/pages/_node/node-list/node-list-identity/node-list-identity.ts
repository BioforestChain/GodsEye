import { Component } from '@angular/core'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { Api } from '@app/app.api'
import { SnackBar } from '@helpers/snackbar'
import { AppService } from '@app/app.service'
import { LoadingController } from '@ionic/angular'
import { AnimationDuration } from '@helpers/constants'

@Component({
  selector: 'node-list-identity',
  templateUrl: 'node-list-identity.html',
})
export class NodeListIdentity {
  animationDuration = AnimationDuration
  chainInfo = this.appService.getChainInfo()
  listActive: 0 | 1 | 2 = 0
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
