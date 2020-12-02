import { Component } from '@angular/core'
import './node-schedule.scss'
import { ViewWillEnter, LoadingController, ViewWillLeave, NavController } from '@ionic/angular'
import { Api } from '@app/app.api'
import { ActivatedRoute } from '@angular/router'
import { SnackBar } from '@helpers/snackbar'
import { AppService, ChainInfo } from '@app/app.service'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { Confirm } from '@helpers/confirm'
import { NodeService } from '@pages/_node/node.service'

@Component({
  selector: 'node-schedule',
  templateUrl: 'node-schedule.html',
})
export class NodeSchedule implements ViewWillEnter, ViewWillLeave {

  chainInfo: ChainInfo = this.appService.getChainInfo()
  constructor(
    private api: Api,
    private route: ActivatedRoute,
    private nav: NavController,
    private snackBar: SnackBar,
    private confirm: Confirm,
    private appService: AppService,
    private nodeService: NodeService,
    private loadingController: LoadingController
  ) {}

  ionViewWillEnter() {
    this.reload()
  }

  ionViewWillLeave() {
  }
  @asyncLoadingGenerator()
  async reload(event?) {
    try {
      const res = await this.api.getScheduledTask({ gensisBlockSignature: this.chainInfo.gensisBlockSignature })
      console.log(res)
    } finally {
      if (event) event.target.complete()
    }
  }
}
