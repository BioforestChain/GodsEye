import { Component, Input, ViewChild } from '@angular/core'
import { FormBuilder, FormControl, FormGroup, FormGroupDirective, Validators } from '@angular/forms'
import { GetMinMaxScope } from '@helpers/utils'
import { ModalController } from '@ionic/angular'
import { ModalApiRequestInterface } from '../modal-api-request-interface/modal-api-request-interface'

@Component({
  selector: 'flow-control-config',
  templateUrl: 'flow-control-config.html',
})
export class FlowControlConfig {
  getMinMaxScope = GetMinMaxScope;
  @Input() mode = 'edit'
  @Input() set initConfig(config) {
    this.config = config
    this.initForm()
  }
  initForm() {
    this.form.patchValue(this.config.flowControlConfig)
    this.form.markAsPristine()
    if (this.mode === 'view') this.form.disable()
  }
  @Input() save
  @ViewChild(FormGroupDirective) formDirective
  form = new FormGroup({
    requestLimit: this.fb.group({
      enable: new FormControl(true),
      count: new FormControl(120, [Validators.required,Validators.min(1)]),
      time: new FormControl(60000, [Validators.required,Validators.min(1),Validators.max(120)]),
      apiRequestInterface: new FormControl({
        // value: {},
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
  constructor(
    private modal: ModalController,
    private fb: FormBuilder
  ) {}
  host
  config
  peersModal
  get enableRequestLimit() {
    return this.form.get('requestLimit.enable').value
  }
  get enableRequestFlowLimit() {
    return this.form.get('flowRequestLimit.enable').value
  }
  get formValue() {
    return { flowControlConfig: this.form.value }
  }
  ngOnInit() {}
  ngOnDestroy() {
    if (this.peersModal) this.peersModal.dismiss()
  }
  submit() {
    if (!this.canSubmit) return
    this.save(this.formValue)
  }
  getApiRequestInterfaceView() {
    const value = (this.form.controls['requestLimit'] as FormGroup).controls['apiRequestInterface'].value
    return Object.keys(value).map(key => ({
      apiName: key,
      count: value[key],
    }))
  }
  async openModal() {
    if (this.mode === 'view') return
    if (!this.enableRequestLimit) return
    const control = (this.form.controls['requestLimit'] as FormGroup).controls['apiRequestInterface']
    const prevValue = control.value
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
      let isDirty = Object.keys(prevValue).length != Object.keys(data).length
      if (!isDirty) {
        for (const p in prevValue) {
          if (prevValue[p] !== data[p]) {
            isDirty = true
            break
          }
        }
      }
      control.setValue(data)
      if (isDirty) {
        control.markAsDirty()
      }
    }
  }

}
