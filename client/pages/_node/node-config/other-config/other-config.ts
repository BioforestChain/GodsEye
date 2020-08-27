import { Component, ViewChild, OnInit } from '@angular/core'
import { FormControl, FormGroup, FormGroupDirective, Validators } from '@angular/forms'
import { NodeConfigService } from '../node-config.service'
import { Subscription } from 'rxjs'

@Component({
  selector: 'other-config',
  templateUrl: 'other-config.html',
})
export class OtherConfig implements OnInit {
  form = new FormGroup({
    serviceMarket: new FormControl(true),
  })
  coreValidators = [Validators.min(1), Validators.max(2)]
  coreForProcessForm = new FormGroup({
    forceUseConfig: new FormControl(true),
    coreNumForDealTransaction: new FormControl(1, this.coreValidators),
    coreNumForMemInfo: new FormControl(1, this.coreValidators),
    coreNumForUntreatedTrs: new FormControl(1, this.coreValidators),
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
  host
  config
  configSub: Subscription
  constructor(private nodeConfigService: NodeConfigService) {}
  async ngOnInit() {
    this.nodeConfigService.configObservable.subscribe(config => {
      this.config = config
      this.host = this.nodeConfigService.host
      if (config) {
        const c = JSON.parse(JSON.stringify(config))
        this.chainPort = c.chainPort
        this.setupForm(this.coreForProcessForm, c.coreForProcess)
        if (c.serviceMarket === undefined) {
          c.serviceMarket = false
        }
        // 顺序有关， 最后处理根配置，因为setupForm会删除没对应control的字段
        this.setupForm(this.form, c)
      }
    })
  }
  setupForm(f, config) {
    Object.keys(config).forEach(k => {
      if (!f.controls[k]) {
        delete config[k]
      }
    })
    f.setValue(config)
  }
  save() {
    if (this.form.status === 'INVALID') return
    const config = this.form.value
    config.coreForProcess = this.coreForProcessForm.value
    this.nodeConfigService.save(config)
  }

  ngOnDestroy() {
    if (this.configSub) this.configSub.unsubscribe()
  }
}
