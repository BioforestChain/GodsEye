import { Component, Input, OnDestroy, OnInit, ViewChild } from '@angular/core'
import { FormControl, FormGroup, FormGroupDirective } from '@angular/forms'

@Component({
  selector: 'network-config',
  templateUrl: 'network-config.html',
})
export class NetworkConfig implements OnInit, OnDestroy {
  @Input() mode = 'edit'
  @Input() set initConfig(config) {
    this.config = config
    this.initForm()
  }
  initForm() {
    this.form.patchValue({ grpcEnable: this.config.networkConfig.grpcEnable })
    this.form.markAsPristine()
    if (this.mode === 'view') this.form.disable()
  }
  @Input() save
  @ViewChild(FormGroupDirective) formDirective
  form = new FormGroup({
    grpcEnable: new FormControl(false)
  })
  host
  config
  constructor() {}
  get canSubmit() {
    return this.form.status === 'VALID'
  }
  get formValue() {
    return { networkConfig: this.form.value }
  }
  ngOnInit() {
  }
  ngOnDestroy() {
  }
  submit() {
    if (!this.canSubmit) return
    this.save(this.formValue)
  }
}
