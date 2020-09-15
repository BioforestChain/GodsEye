import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core'
import { FormControl, FormGroup, FormGroupDirective, Validators } from '@angular/forms'
import { Subscription } from 'rxjs'
import { NodeConfigService } from '../node-config.service'
import { ModalController } from '@ionic/angular'
import { ModalReqCheckWhiteList } from '../modal-req-check-white-list/modal-req-check-white-list'

@Component({
  selector: 'start-config',
  templateUrl: 'start-config.html',
})
export class StartConfig implements OnInit, OnDestroy {
  @ViewChild(FormGroupDirective) formDirective
  form = new FormGroup({
    generateBlockEnable: new FormControl(false),
    remark: new FormControl(''),
    useCheckPoint: new FormControl(false),
    numberOfReservedCheckPoint: new FormControl(1, [Validators.required]),
    maxChannelNumber: new FormControl(1, [Validators.required]),
    peers: new FormControl([]),
  })
  // peers=[]
  constructor(private nodeConfigService: NodeConfigService, private modal: ModalController) {}
  host
  config
  configSub: Subscription
  peersModal
  get enableCheckpoint() {
    return this.form.get('useCheckPoint').value
  }
  set enableCheckpoint(v) {
    this.handleToggleChange('useCheckPoint', v)
  }
   get canSubmit() {
    return this.form.status === 'VALID'
  }
  handleToggleChange(name: string, checked) {
    switch (name) {
      case 'useCheckPoint':
        {
          this.setControlFor(this.form, x => x === 'numberOfReservedCheckPoint', checked)
        }
        break
    }
  }
  setControlFor(fg: FormGroup, predict: (x: string) => boolean, enable) {
    const ctrls = fg.controls
    Object.keys(ctrls).forEach(k => {
      if (predict(k)) {
        if (enable) {
          ctrls[k].enable()
        } else {
          ctrls[k].disable()
        }
      }
    })
  }
  async ngOnInit() {
    this.nodeConfigService.configObservable.subscribe(config => {
      this.config = config
      this.host = this.nodeConfigService.host
      if (config) this.form.setValue(config.startConfig)
    })
  }
  save() {
    if (this.form.status === 'INVALID') return
    const startConfig = this.form.value
    this.nodeConfigService.save({ startConfig })
  }
  async openPeersModal() {
    this.peersModal = await this.modal.create({
      component: ModalReqCheckWhiteList,
      componentProps: {
        peers: this.form.controls['peers'].value,
      },
      mode: 'ios',
    })
    await this.peersModal.present()
    const { data } = await this.peersModal.onWillDismiss()
    this.form.controls['peers'].setValue(data)
    //this.peers=data
  }
  ngOnDestroy() {
    if (this.configSub) this.configSub.unsubscribe()
    if (this.peersModal) this.peersModal.dismiss()
  }
}
