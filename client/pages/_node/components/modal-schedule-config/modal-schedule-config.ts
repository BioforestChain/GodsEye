import { Component, Input, NgZone, OnDestroy, OnInit, ViewChild } from '@angular/core'
import { LoadingController, ModalController } from '@ionic/angular'
import { NodeService } from '@pages/_node/node.service'
import { Api } from '@app/app.api'
import { SnackBar } from '@helpers/snackbar'
import { AppService } from '@app/app.service'
import { enterLeaveAnimation } from '@helpers/animations'

@Component({
  selector: 'modal-schedule-config',
  templateUrl: 'modal-schedule-config.html',
})
export class ModalScheduleConfig implements OnInit, OnDestroy {
  @Input() config

  constructor(
    private modal: ModalController,
    private api: Api,
    private snackBar: SnackBar,
    private nodeService: NodeService,
    private appService: AppService,
    private zone: NgZone,
    private loadingController: LoadingController
  ) {
  }
}
