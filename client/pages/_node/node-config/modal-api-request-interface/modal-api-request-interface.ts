import { Component, Input } from '@angular/core'
import { ModalController } from '@ionic/angular'
import { NodeConfigService } from '../node-config.service'
import { MatCheckboxChange } from '@angular/material/checkbox'

const apiPrefix = '/system/'
const apiList = {
  'post /safetyClose': 'safetyClose',
  'post /setSystemKey': 'setSystemKey',
  'post /verifySystemKey': 'verifySystemKey',
  'post /addSystemAdmin': 'addSystemAdmin',
  'post /resetSystemAdmin': 'resetSystemAdmin',
  'post /bindingAccount': 'bindingAccount',
  'post /setSystemDelegateMutli': 'setSystemDelegateMutli',
  'post /getSystemDelegate': 'getSystemDelegate',
  'post /getSystemDelegateMutli': 'getSystemDelegateMutli',
  'post /getSystemDelegateDetail': 'getSystemDelegateDetail',
  'post /getSystemNodeInfo': 'getSystemNodeInfo',
  'post /miningMachineInfo': 'miningMachineInfo',
  'post /getSystemAdmin': 'getSystemAdmin',
  'post /setSystemConfig': 'setSystemConfig',
  'post /getRuntimeState': 'getRuntimeState',
  'post /getSystemMonitor': 'getSystemMonitor',
  'post /getSystemLoggerType': 'getSystemLoggerType',
  'post /getSystemLoggerList': 'getSystemLoggerList',
  'post /getSystemLoggerDetail': 'getSystemLoggerDetail',
  'post /delSystemLogger': 'delSystemLogger',
  'post /getSystemConfigInfo': 'getSystemConfigInfo',
  'post /getSystemConfigInfoDetail': 'getSystemConfigInfoDetail',
  'post /setEmailAddress': 'setEmailAddress',
  'post /getEmailAddress': 'getEmailAddress',
  'post /verifySystemAdmin': 'verifySystemAdmin',
  'post /verifySystemSecret': 'verifySystemSecret',
  'post /setSystemWhiteList': 'setSystemWhiteList',
  'post /getSystemWhiteList': 'getSystemWhiteList',
  'post /delSystemWhiteList': 'delSystemWhiteList',
  'post /getProcessCPU': 'getProcessCPU',
  'post /getProcessMemory': 'getProcessMemory',
  'post /getProcessNetwork': 'getProcessNetwork',
  'get /getSystemInfo': 'getSystemInfo',
  'get /getMachineStatus': 'getMachineStatus',
  'get /getBfchainVersion': 'getBfchainVersion',
  'put /delSystemAdmin': 'delSystemAdmin',
  'post /getServiceInfo': 'getServiceInfo',
  'post /getServicePeerInfo': 'getServicePeerInfo',
  'post /setSocketEmitEnable': 'setSocketEmitEnable',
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
        count: (v && v[apiPrefix + item]) || 60,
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
