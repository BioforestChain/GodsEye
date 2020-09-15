import { Component, ViewChild, OnInit } from '@angular/core'
import { FormControl, FormGroup, FormGroupDirective, Validators, FormBuilder } from '@angular/forms'
import { NodeConfigService } from '../node-config.service'
import { Subscription } from 'rxjs'

@Component({
  selector: 'other-config',
  templateUrl: 'other-config.html',
})
export class OtherConfig implements OnInit {
  @ViewChild(FormGroupDirective) formDirective
  coreValidators = [Validators.required, Validators.min(1), Validators.max(2)]
  form = new FormGroup({
    serviceMarket: new FormControl(true),
    coreForProcess: this.fb.group({
      forceUseConfig: new FormControl(true),
      coreNumForDealTransaction: new FormControl(1, this.coreValidators),
      coreNumForMemInfo: new FormControl(1, this.coreValidators),
      coreNumForUntreatedTrs: new FormControl(1, this.coreValidators),
    }),
  })

  chainPort = {}

  ports = [
    { name: '转发端口', field: 'turnserver' },
    { name: '管理端口', field: 'system_websocket_port' },
    { name: 'GRPC端口', field: 'grpc' },
    { name: '升级端口', field: 'update_service_port' },
    { name: '服务端口', field: 'service_port' },
    { name: '数据库端口', field: 'mongodb' },
    { name: '进程锁端口', field: 'clusterLock' },
  ]
   get canSubmit() {
    return this.form.status === 'VALID'
  }
  host
  config
  configSub: Subscription
  constructor(private nodeConfigService: NodeConfigService, private fb: FormBuilder) {}
  handleToggleChange(name: string, checked) {
    if (name === 'coreForProcess.forceUseConfig') {
      const fg = this.form.get('coreForProcess') as FormGroup
      this.setControlFor(fg, x => x.startsWith('core'), checked)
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
  get enableCoreConfig() {
    return this.form.get('coreForProcess.forceUseConfig').value
  }
  set enableCoreConfig(v) {
    this.handleToggleChange('coreForProcess.forceUseConfig', v)
  }

  async ngOnInit() {
    this.nodeConfigService.configObservable.subscribe(config => {
      this.config = config
      this.host = this.nodeConfigService.host
      if (config) {
        const c = JSON.parse(JSON.stringify(config))
        this.chainPort = c.chainPort
        // this.form.setValue(c)
        // this.setupForm(this.coreForProcessForm, c.coreForProcess)
        // if (c.serviceMarket === undefined) {
        //   c.serviceMarket = false
        // }
        // // 顺序有关， 最后处理根配置，因为setupForm会删除没对应control的字段
        this.setupForm(this.form, c)
      }
    })
  }
  setupForm(f, config) {
    Object.keys(config).forEach(k => {
      const fg = f.get(k)
      if (!fg) {
        delete config[k]
      } else if (fg instanceof FormGroup) {
        this.setupForm(fg, config[k])
      }
    })
    f.setValue(config)
  }
  save() {
    if (this.form.status === 'INVALID') return
    const config = this.form.value
    // config.coreForProcess = this.coreForProcessForm.value
    this.nodeConfigService.save(config)
  }

  ngOnDestroy() {
    if (this.configSub) this.configSub.unsubscribe()
  }
}
