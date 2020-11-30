import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core'
import { FormControl, FormGroup, FormGroupDirective } from '@angular/forms'
import { NodeConfigService } from '@pages/_node/node-config/node-config.service'
import { Subscription } from 'rxjs'
import { ConfigForm } from '@helpers/decorators'

@Component({
  selector: 'network-config',
  templateUrl: 'network-config.html',
})
@ConfigForm('networkConfig')
export class NetworkConfig implements OnInit, OnDestroy {
  @ViewChild(FormGroupDirective) formDirective
  form = new FormGroup({
    grpcEnable: new FormControl(false)
  })
  host
  config
  configSub: Subscription
  constructor(
    private nodeConfigService: NodeConfigService,
  ) {
  }
  get canSubmit() {
    return this.form.status === 'VALID'
  }
  async ngOnInit() {
    this.configSub = this.nodeConfigService.configObservable.subscribe(config => {
      this.config = config
      this.host = this.nodeConfigService.host
      if (config) this.form.setValue({ grpcEnable: config.networkConfig.grpcEnable })
    })
  }
  ngOnDestroy() {
    if (this.configSub) this.configSub.unsubscribe()
  }
  save() {
    if (this.form.status === 'INVALID') return
    const networkConfig = this.form.value
    this.nodeConfigService.save({ networkConfig })
  }
}
