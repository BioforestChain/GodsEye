import { Component, Input, OnDestroy, OnInit, ViewChild } from '@angular/core'
import { FormControl, FormGroup, FormGroupDirective } from '@angular/forms'

@Component({
  selector: 'network-config',
  templateUrl: 'network-config.html',
})
export class NetworkConfig implements OnInit, OnDestroy {
  @Input() set initConfig(config) {
    this.config = config
    this.initForm()
  }
  initForm() {
    this.form.setValue({ grpcEnable: this.config.networkConfig.grpcEnable })
    this.form.markAsPristine()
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
  ngOnInit() {
  }
  ngOnDestroy() {
  }
  submit() {
    if (!this.canSubmit) return
    const networkConfig = this.form.value
    this.save({ networkConfig })
  }
}
