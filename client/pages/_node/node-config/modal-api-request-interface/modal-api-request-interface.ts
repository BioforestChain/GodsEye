import { Component, Input } from '@angular/core'
import { ModalController } from '@ionic/angular'
import { NodeConfigService } from '../node-config.service'

@Component({
  selector: 'modal-api-request-interface',
  templateUrl: 'modal-api-request-interface.html',
})
export class ModalApiRequestInterface {
  _apiRequestInterface = []
  modelList = []
  @Input() set apiRequestInterface(v) {
    const keys = Object.keys(v)
    for (let i = 0, l = keys.length; i < l; i++) {
      this._apiRequestInterface.push({
        apiName: keys[i],
        count: v[keys[i]]
      })
    }
    this.modelList = new Array(this._apiRequestInterface.length).fill(false)
  }
  get apiRequestInterface() {
    return this._apiRequestInterface
  }
  constructor(
    private nodeConfigService: NodeConfigService,
    private modal: ModalController
  ) {
  }
  selectMode = false
  get selectLength() {
    return this.modelList.filter(item => item === true).length;
  }
  setSelectAll() {
    const flag = this.selectLength !== this._apiRequestInterface.length;
    this.modelList = new Array(this._apiRequestInterface.length).fill(flag)
  }
  confirm() {

  }
  back() {
    this.modal.dismiss(this.apiRequestInterface)
  }
}
