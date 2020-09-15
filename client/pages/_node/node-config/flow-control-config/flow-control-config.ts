import { Component, ViewChild } from '@angular/core'
import { FormBuilder, FormControl, FormGroup, FormGroupDirective, Validators } from '@angular/forms'
import { NodeConfigService } from '@pages/_node/node-config/node-config.service'
import { ModalController } from '@ionic/angular'
import { Subscription } from 'rxjs'
import { ModalApiRequestInterface } from '@pages/_node/node-config/modal-api-request-interface/modal-api-request-interface'

@Component({
  selector: 'flow-control-config',
  templateUrl: 'flow-control-config.html',
})
export class FlowControlConfig {
  @ViewChild(FormGroupDirective) formDirective
  form = new FormGroup({
    requestLimit: this.fb.group({
      enable: new FormControl(true),
      count: new FormControl(120, [Validators.required]),
      time: new FormControl(60000, [Validators.required]),
      apiRequestInterface: new FormControl({
        value: {},
      }),
    }),
    flowRequestLimit: this.fb.group({
      enable: new FormControl(true),
      count: new FormControl(120, [Validators.required]),
      time: new FormControl(60000, [Validators.required]),
    }),
  })
  get canSubmit() {
    return this.form.status === 'VALID'
  }
  constructor(private nodeConfigService: NodeConfigService, private modal: ModalController, private fb: FormBuilder) {}
  host
  config
  configSub: Subscription
  peersModal
  get enableRequestLimit() {
    return this.form.get('requestLimit.enable').value
  }
  set enableRequestLimit(v) {
    this.handleToggleChange('requestLimit.enable', v)
  }
  get enableRequestFlowLimit() {
    return this.form.get('flowRequestLimit.enable').value
  }
  set enableRequestFlowLimit(v) {
    this.handleToggleChange('flowRequestLimit.enable', v)
  }
  handleToggleChange(name: string, checked) {
    switch (name) {
      case 'requestLimit.enable':
        {
          this.setControlFor(this.form.get('requestLimit') as FormGroup, x => x !== 'enable', checked)
        }
        break
      case 'flowRequestLimit.enable':
        {
          this.setControlFor(this.form.get('flowRequestLimit') as FormGroup, x => x !== 'enable', checked)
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
      if (config) this.form.setValue(config.flowControlConfig)
    })
  }
  save() {
    if (this.form.status === 'INVALID') return
    const flowControlConfig = this.form.value
    this.nodeConfigService.save({ flowControlConfig })
  }
  async openModal() {
    if (!this.enableRequestLimit) return
    this.peersModal = await this.modal.create({
      component: ModalApiRequestInterface,
      componentProps: {
        apiRequestInterface: (this.form.controls['requestLimit'] as FormGroup).controls['apiRequestInterface'].value
      },
      mode: 'ios',
    })
    await this.peersModal.present()
    const { data } = await this.peersModal.onWillDismiss()
    ;(this.form.controls['requestLimit'] as FormGroup).controls['apiRequestInterface'].setValue(data)
  }
  ngOnDestroy() {
    if (this.configSub) this.configSub.unsubscribe()
    if (this.peersModal) this.peersModal.dismiss()
  }
}
