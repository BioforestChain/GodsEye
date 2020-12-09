import { Component, ViewChild, OnInit, Input } from '@angular/core'
import { FormControl, FormGroup, FormGroupDirective, Validators, FormBuilder } from '@angular/forms'

@Component({
  selector: 'other-config',
  templateUrl: 'other-config.html',
})
export class OtherConfig implements OnInit {
  @Input() mode = 'edit'
  @Input() set initConfig(config) {
    this.config = config
    this.chainPort = config.chainPort
    this.initForm()
  }
  initForm() {
    this.form.patchValue(this.config)
    this.form.markAsPristine()
    if (this.mode === 'view') this.form.disable()
  }
  @Input() save
  @ViewChild(FormGroupDirective) formDirective
  form = new FormGroup({
    // serviceMarket: new FormControl(true),
    coreForProcess: this.fb.group({
      forceUseConfig: new FormControl(true),
      coreNumForDealTransaction: new FormControl(1, [Validators.required, Validators.min(1)]),
      coreNumForMemInfo: new FormControl(1, [Validators.required, Validators.min(1)]),
      coreNumForUntreatedTrs: new FormControl(1, [Validators.required, Validators.min(1)]),
    }),
  })

  chainPort = {}

  ports = [
    { name: '转发端口', field: 'turnserver' },
    { name: '节点管理端口', field: 'system_websocket_port' },
    { name: 'GRPC端口', field: 'grpc' },
    { name: '升级端口', field: 'update_service_port' },
    { name: '数据库端口', field: 'mongodb' },
    { name: '进程锁端口', field: 'clusterLock' },
    { name: '服务市场端口', field: 'service_port' },
  ]

  host
  config
  constructor(private fb: FormBuilder) {}

  get enableCoreConfig() {
    return this.form.get('coreForProcess.forceUseConfig').value
  }
  get canSubmit() {
    return this.form.status === 'VALID'
  }
  ngOnInit() {}
  ngOnDestroy() {}
  get formValue() {
    return this.form.value
  }
  submit() {
    if (!this.canSubmit) return
    this.save(this.formValue)
  }
}
