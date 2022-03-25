import { Component, Input, OnDestroy, OnInit, ViewChild } from '@angular/core'
import { FormControl, FormGroup, FormGroupDirective, Validators } from '@angular/forms'
import { GetMinMaxScope } from '@helpers/utils';

@Component({
  selector: 'log-config',
  templateUrl: 'log-config.html',
})
export class LogConfig implements OnInit, OnDestroy {
  getMinMaxScope = GetMinMaxScope;
  @Input() mode = 'edit'
  @Input() set initConfig(config) {
    this.config = config
    this.initForm()
  }
  initForm() {
    this.form.patchValue(this.config.logConfig)
    this.form.markAsPristine()
    if (this.mode === 'view') this.form.disable()
  }
  @Input() save
  loggerLevelOptions = [
    { label: 'debug', value: 'debug' },
    { label: 'info', value: 'info' },
    { label: 'warn', value: 'warn' },
    { label: 'error', value: 'error' },
  ]
  @ViewChild(FormGroupDirective) formDirective
  form = new FormGroup({
    consoleLogLevel: new FormControl(1),
    fileLogLevel: new FormControl(1),
    fileLogDateExpire: new FormControl(true),
    fileLogLimit: new FormControl(100, [Validators.required, Validators.min(10), Validators.max(200)]),
    fileLogBackup: new FormControl(60, [Validators.required, Validators.min(1), Validators.max(200)]),
    fileLogDaysToKeep: new FormControl(30, [Validators.required, Validators.min(1), Validators.max(60)]),
  })
  get canSubmit() {
    return this.form.status === 'VALID'
  }
  host
  config
  constructor() {}
  get enableLogAutoClear() {
    return this.form.get('fileLogDateExpire').value
  }
  get formValue() {
    return { logConfig: this.form.value }
  }
  ngOnInit() {}
  ngOnDestroy() {}
  submit() {
    if (!this.canSubmit) return
    this.save(this.formValue)
  }
}
