import { Component, Input } from '@angular/core'
import { ModalController } from '@ionic/angular'
import { NodeConfigService } from '../node-config.service'
import { MatCheckboxChange } from '@angular/material/checkbox'

const apiPrefix = '/system/'
const apiList = {
  'onQueryTransaction': 'onQueryTransaction',
  'onQueryBlock': 'onQueryBlock',
  'onNewBlock': 'onNewBlock',
  'onNewTransaction': 'onNewTransaction',
  // type ApiRequestInterfaceType = "onQueryTransaction" | "onQueryBlock" | "onNewBlock" | "onNewTransaction";
}

@Component({
  selector: 'modal-api-request-interface',
  templateUrl: 'modal-api-request-interface.html',
})
export class ModalApiRequestInterface {
  _apiRequestInterface: { apiName: string; count: number; status: boolean }[]
  @Input() set apiRequestInterface(v) {
    this._apiRequestInterface = Object.values(apiList).map(item => {
      return {
        apiName: apiPrefix + item,
        count: (v && v[apiPrefix + item]) || 100000,
        status: !!(v && v[apiPrefix + item]),
      }
    })
  }
  get apiRequestInterface() {
    return this._apiRequestInterface
  }
  constructor(private nodeConfigService: NodeConfigService, public modal: ModalController) {}
  selectMode = true
  get selectLength() {
    return this.apiRequestInterface.filter(item => item.status === true).length
  }
  get selectAllState() {
    return this.selectLength === this.apiRequestInterface.length
  }
  set selectAllState(flag) {
    this.apiRequestInterface.forEach(item => (item.status = flag))
  }
  increaseCount(item, c: number) {
    if (typeof item.count === 'string') {
      item.count = parseInt(item.count)
    }
    if (c < 0 && item.count === 0) {
      return
    }
    item.count += c
  }
  confirm() {
    const o = {}
    this.apiRequestInterface.forEach(item => {
      if (item.status) {
        o[item.apiName] = item.count
      }
    })
    this.modal.dismiss(o)
  }
  back() {
    this.modal.dismiss(null)
  }
}
