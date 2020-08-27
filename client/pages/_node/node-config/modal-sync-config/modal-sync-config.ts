import { Component } from '@angular/core'
import { ModalController } from '@ionic/angular'
import { NodeConfigService } from '../node-config.service'

@Component({
  selector: 'modal-sync-config',
  templateUrl: 'modal-sync-config.html',
})
export class ModalSyncConfig {
  constructor(
    private nodeConfigService: NodeConfigService,
    private modal: ModalController
  ) {
  }
  back() {
    this.modal.dismiss()
  }
}
