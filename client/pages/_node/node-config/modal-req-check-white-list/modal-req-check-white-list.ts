import { Component, Input, ViewChild } from '@angular/core'
import { ModalController } from '@ionic/angular'
import { NodeConfigService } from '../node-config.service'
import { AbstractControl, FormControl, FormGroup, FormGroupDirective, Validators } from '@angular/forms'
import { ipPortReg } from '@helpers/utils'

@Component({
  selector: 'modal-req-check-white-list',
  templateUrl: 'modal-req-check-white-list.html',
})
export class ModalReqCheckWhiteList {
  _peer = []
  modelList = []
  @Input() set peers(v) {
    this._peer = v
    this.modelList = new Array(this._peer.length).fill(false)
  }
  get peers() {
    return this._peer
  }
  constructor(
    private nodeConfigService: NodeConfigService,
    private modal: ModalController
  ) {
  }
  step: 1 | 2 = 1
  selectMode = false
  get selectLength() {
    return this.modelList.filter(item => item === true).length;
  }
  mode: 'batch' | 'single' = 'batch'
  setSelectAll() {
    const flag = this.selectLength !== this.peers.length;
    this.modelList = new Array(this._peer.length).fill(flag)
  }
  confirmSelect() {
    this.peers = this.peers.filter((item, index) => this.modelList[index] === false)
  }
  back() {
    if (this.step === 2) {
      this.step = 1
    } else {
      this.modal.dismiss(this.peers)
    }
  }
  confirm() {
    this.modal.dismiss(this.peers)
  }
}
