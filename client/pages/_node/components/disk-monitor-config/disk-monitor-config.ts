import { Component, Input, ViewChild } from '@angular/core'
import { FormControl, FormGroup, FormGroupDirective, Validators } from '@angular/forms'

@Component({
  selector: 'disk-monitor-config',
  templateUrl: 'disk-monitor-config.html',
})
export class DiskMonitorConfig {
  @Input() mode = 'edit'
  @Input() set initConfig(config) {
    this.config = config
    this.initForm()
  }
  initForm() {
    this.form.patchValue(this.config.diskMonitorConfig)
    this.form.markAsPristine()
    if (this.mode === 'view') this.form.disable()
  }
  @Input() save
  @ViewChild(FormGroupDirective) formDirective
  form = new FormGroup({
    enable: new FormControl(true),
    checkInterval: new FormControl(1, [Validators.required, Validators.min(1)]),
    clearWhenFreeSpaceLowerThan: new FormControl(1, [Validators.required, Validators.min(1), Validators.max(100)]),
  })
  host
  config
  get canSubmit() {
    return this.form.status === 'VALID'
  }
  get formValue() {
    return { diskMonitorConfig: this.form.value }
  }
  constructor() {}
  ngOnInit() {}
  ngOnDestroy() {}

  get enableAutoClear() {
    return this.form.get('enable').value
  }
  submit() {
    if (!this.canSubmit) return
    this.save(this.formValue)
  }
}
