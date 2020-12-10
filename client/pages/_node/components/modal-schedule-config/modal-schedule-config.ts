import { Component, Input } from '@angular/core'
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
export class ModalScheduleConfig {
  @Input() config
  @Input() name
  @Input() key?
  @Input() node?
  @Input() mode: 'edit' | 'view' = 'edit'
  constructor(
    private api: Api,
    private snackBar: SnackBar,
    private nodeService: NodeService,
    private appService: AppService,
    private modal: ModalController,
    private loadingController: LoadingController
  ) {
    this.saveConfig = this.saveConfig.bind(this)
  }
  saveConfig(config) {
    this.modal.dismiss(config)
  }
  back() {
    this.modal.dismiss()
  }

  getIfStatus(key: string) {
    if (key === 'otherConfig') {
      return this.key === key || (this.mode === 'view' && this.config['coreForProcess'])
    }
    return this.key === key || (this.mode === 'view' && this.config[key])
  }
  ngOnDestroy(){}
  ngOnInit(){}
}
