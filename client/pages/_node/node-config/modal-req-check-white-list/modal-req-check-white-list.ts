import { Component } from '@angular/core'
import { ModalController } from '@ionic/angular'
import { NodeConfigService } from '../node-config.service'

@Component({
  selector: 'modal-req-check-white-list',
  templateUrl: 'modal-req-check-white-list.html',
})
export class ModalReqCheckWhiteList {
  constructor(
    private nodeConfigService: NodeConfigService,
    private modal: ModalController
  ) {
  }
  back() {
    this.modal.dismiss()
  }
}
