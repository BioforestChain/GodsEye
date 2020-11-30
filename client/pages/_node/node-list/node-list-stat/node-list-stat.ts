import { Component } from '@angular/core'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { Api } from '@app/app.api'
import { SnackBar } from '@helpers/snackbar'
import { AppService } from '@app/app.service'
import { LoadingController, NavController } from '@ionic/angular'
import { NodeService } from '@pages/_node/node.service'
import { Confirm } from '@helpers/confirm'

@Component({
  selector: 'node-list-stat',
  templateUrl: 'node-list-stat.html',
})
export class NodeListStat {
  rewardTotal = 0
  rewardYesterdayTotal = 0
  viewIndex = 1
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
