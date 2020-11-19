import { Component, Input } from '@angular/core'
import { ModalController } from '@ionic/angular'

@Component({
  selector: 'result-page',
  templateUrl: 'result-page.html',
})
export class ResultPage {
  @Input() public result
  step: 1 | 2 = 1
  type = 1
  constructor(
    private modal: ModalController
  ) {}
  back() {
    this.modal.dismiss()
  }
}
