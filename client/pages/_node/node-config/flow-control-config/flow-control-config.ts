import { Component, ViewChild } from '@angular/core'
import { FormBuilder, FormControl, FormGroup, FormGroupDirective, Validators } from '@angular/forms'
import { NodeConfigService } from '@pages/_node/node-config/node-config.service'
import { ModalController } from '@ionic/angular'
import { Subscription } from 'rxjs'
import { ModalApiRequestInterface } from '@pages/_node/node-config/modal-api-request-interface/modal-api-request-interface'
import { ConfigForm } from '@helpers/decorators'
import { NodeConfigHelper } from '../node-config-helper'

@Component({
  selector: 'flow-control-config',
  templateUrl: 'flow-control-config.html',
})
@ConfigForm('flowControlConfig')
export class FlowControlConfig {
  @ViewChild(FormGroupDirective) formDirective
  form = new FormGroup({
    requestLimit: this.fb.group({
      enable: new FormControl(true),
      count: new FormControl(120, [Validators.required,Validators.min(1)]),
      time: new FormControl(60000, [Validators.required,Validators.min(1),Validators.max(120)]),
      apiRequestInterface: new FormControl({
        value: {},
      }),
    }),
    flowRequestLimit: this.fb.group({
      enable: new FormControl(true),
      count: new FormControl(120, [Validators.required,Validators.min(10),Validators.max(200)]),
      time: new FormControl(1, [Validators.required,Validators.min(1),Validators.max(120)]),
    }),
  })
  get canSubmit() {
    return this.form.status === 'VALID'
  }
  constructor(private nodeConfigService: NodeConfigService, private modal: ModalController, private fb: FormBuilder, private helper: NodeConfigHelper) {}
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
          this.helper.setControlFor(this.form.get('requestLimit') as FormGroup, x => x !== 'enable', checked)
        }
        break
      case 'flowRequestLimit.enable':
        {
          this.helper.setControlFor(this.form.get('flowRequestLimit') as FormGroup, x => x !== 'enable', checked)
        }
        break
    }
  }
  async ngOnInit() {
    this.configSub = this.nodeConfigService.configObservable.subscribe(config => {
      this.config = config
      this.host = this.nodeConfigService.host
      if (config) {
        this.helper.setupForm(this.form, config.flowControlConfig)
        ;['requestLimit.enable', 'flowRequestLimit.enable'].forEach(x => {
          this.handleToggleChange(x, this.form.get(x).value)
        })
      }
    })
  }
  save() {
    const flowControlConfig = this.form.value
    this.nodeConfigService.save({ flowControlConfig })
  }
  async openModal() {
    if (!this.enableRequestLimit) return
    const ctrl = (this.form.controls['requestLimit'] as FormGroup).controls['apiRequestInterface']
    const prevValue = ctrl.value
    this.peersModal = await this.modal.create({
      component: ModalApiRequestInterface,
      componentProps: {
        apiRequestInterface: prevValue,
      },
      mode: 'ios',
    })
    await this.peersModal.present()
    const { data } = await this.peersModal.onWillDismiss()
    // 直接点击返回会返回空数据
    if (data) {
      let isDirty = false
      isDirty = Object.keys(prevValue).length != Object.keys(data).length
      if (!isDirty) {
        for (const p in prevValue) {
          if (prevValue[p] !== data[p]) {
            isDirty = true
            break
          }
        }
      }
      ctrl.setValue(data)
      if (isDirty) {
        ctrl.markAsDirty()
      }
    }
  }
  ngOnDestroy() {
    if (this.configSub) this.configSub.unsubscribe()
    if (this.peersModal) this.peersModal.dismiss()
  }
}
