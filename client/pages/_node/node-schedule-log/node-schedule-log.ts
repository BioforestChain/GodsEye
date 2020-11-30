import { Component } from '@angular/core'
import './node-schedule-log.scss'
import { ViewWillEnter, LoadingController, ViewWillLeave, NavController } from '@ionic/angular'
import { Api } from '@app/app.api'
import { ActivatedRoute } from '@angular/router'
import { SnackBar } from '@helpers/snackbar'
import { AppService } from '@app/app.service'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { Confirm } from '@helpers/confirm'
import { NodeService } from '@pages/_node/node.service'
import { AnimationDuration } from '@helpers/constants'

@Component({
  selector: 'node-schedule-log',
  templateUrl: 'node-schedule-log.html',
})
export class NodeScheduleLog implements ViewWillEnter, ViewWillLeave {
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
  animationDuration = AnimationDuration
  type: 1 | 2 | 3 = 1
  ionViewWillEnter() {
  }

  ionViewWillLeave() {
  }
}
