import { Component } from '@angular/core'
import './node-schedule-add.scss'
import { ViewWillEnter, LoadingController, ViewWillLeave, NavController } from '@ionic/angular'
import { Api } from '@app/app.api'
import { ActivatedRoute } from '@angular/router'
import { SnackBar } from '@helpers/snackbar'
import { AppService } from '@app/app.service'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { Confirm } from '@helpers/confirm'
import { NodeService } from '@pages/_node/node.service'

@Component({
  selector: 'node-schedule-add',
  templateUrl: 'node-schedule-add.html',
})
export class NodeScheduleAdd implements ViewWillEnter, ViewWillLeave {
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
  }

  ionViewWillLeave() {
  }
}
