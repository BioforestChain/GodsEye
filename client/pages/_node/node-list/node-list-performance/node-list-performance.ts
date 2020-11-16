import { Component } from '@angular/core'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { Api } from '@app/app.api'
import { SnackBar } from '@helpers/snackbar'
import { AppService } from '@app/app.service'
import { LoadingController, NavController } from '@ionic/angular'
import { NodeService } from '@pages/_node/node.service'
import { Confirm } from '@helpers/confirm'

@Component({
  selector: 'node-list-performance',
  templateUrl: 'node-list-performance.html',
})
export class NodeListPerformance {

  constructor(
    private api: Api,
    private snackBar: SnackBar,
    private appService: AppService,
    private nav: NavController,
    private confirm: Confirm,
    private nodeService: NodeService,
    private loadingController: LoadingController
  ) {}
  @asyncLoadingGenerator()
  async reload() {
  }
}
