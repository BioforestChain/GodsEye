import { Component } from '@angular/core'
import { ModalController } from '@ionic/angular'
import { NodeConfigService } from '../node-config.service'

@Component({
  selector: 'modal-api-request-interface',
  templateUrl: 'modal-api-request-interface.html',
})
export class ModalApiRequestInterface {
  constructor(
    private nodeConfigService: NodeConfigService,
    private modal: ModalController
  ) {
  }
  back() {
    this.modal.dismiss()
  }
}
