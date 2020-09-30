import { Component, ViewChild, OnInit } from '@angular/core'
import { FormControl, FormGroup, FormGroupDirective, Validators, FormBuilder } from '@angular/forms'
import { NodeConfigService } from '../node-config.service'
import { Subscription } from 'rxjs'
import { NodeConfigHelper } from '../node-config-helper'
import { ConfigForm } from '@helpers/decorators'

const patternReg = /[12]{1}/
@Component({
  selector: 'other-config',
  templateUrl: 'other-config.html',
})
@ConfigForm(null)
export class OtherConfig implements OnInit {
  @ViewChild(FormGroupDirective) formDirective
  form = new FormGroup({
    // serviceMarket: new FormControl(true),
    coreForProcess: this.fb.group({
      forceUseConfig: new FormControl(true),
      coreNumForDealTransaction: new FormControl(1, [Validators.required, Validators.pattern(patternReg)]),
      coreNumForMemInfo: new FormControl(1, [Validators.required, Validators.pattern(patternReg)]),
      coreNumForUntreatedTrs: new FormControl(1, [Validators.required, Validators.pattern(patternReg)]),
    }),
  })

  chainPort = {}

  ports = [
    { name: '转发端口', field: 'turnserver' },
    { name: '节点管理端口', field: 'system_websocket_port' },
    { name: 'GRPC端口', field: 'grpc' },
    { name: '升级端口', field: 'update_service_port' },
    { name: '服务端口', field: 'service_port' },
    { name: '数据库端口', field: 'mongodb' },
    { name: '进程锁端口', field: 'clusterLock' },
    { name: '服务市场端口', field: 'service_port' },
  ]
  get canSubmit() {
    return this.form.status === 'VALID'
  }
  host
  config
  configSub: Subscription
  constructor(private nodeConfigService: NodeConfigService, private fb: FormBuilder, private helper: NodeConfigHelper) {}
  handleToggleChange(name: string, checked) {
    if (name === 'coreForProcess.forceUseConfig') {
      const fg = this.form.get('coreForProcess') as FormGroup
      this.helper.setControlFor(fg, x => x.startsWith('core'), checked)
    }
  }

  get enableCoreConfig() {
    return this.form.get('coreForProcess.forceUseConfig').value
  }
  set enableCoreConfig(v) {
    this.handleToggleChange('coreForProcess.forceUseConfig', v)
  }

  async ngOnInit() {
    this.configSub = this.nodeConfigService.configObservable.subscribe(config => {
      this.config = config
      this.host = this.nodeConfigService.host
      if (config) {
        this.chainPort = config.chainPort
        // 顺序有关， 最后处理根配置，因为setupForm会删除没对应control的字段
        this.helper.setupForm(this.form, config)
        ;['coreForProcess.forceUseConfig'].forEach(x => {
          this.handleToggleChange(x, this.form.get(x).value)
        })
      }
    })
  }
  save() {
    const config = this.form.value
    this.nodeConfigService.save(config)
  }

  ngOnDestroy() {
    if (this.configSub) this.configSub.unsubscribe()
  }
}
