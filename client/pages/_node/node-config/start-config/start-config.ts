import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core'
import { FormControl, FormGroup, FormGroupDirective, Validators } from '@angular/forms'
import { Subscription } from 'rxjs'
import { NodeConfigService } from '../node-config.service'

@Component({
  selector: 'start-config',
  templateUrl: 'start-config.html',
})
export class StartConfig implements OnInit, OnDestroy {
  @ViewChild(FormGroupDirective) formDirective
  form = new FormGroup({
    generateBlockEnable: new FormControl(false),
    remark: new FormControl(''),
    useCheckPoint: new FormControl(false),
    numberOfReservedCheckPoint: new FormControl(1, [Validators.required]),
    maxChannelNumber: new FormControl(1, [Validators.required]),
    peers: new FormControl([])
  })
  constructor(
    private nodeConfigService: NodeConfigService
  ) {
  }
  host
  config
  configSub: Subscription
  async ngOnInit() {
    this.nodeConfigService.configObservable.subscribe(config => {
      this.config = config
      this.host = this.nodeConfigService.host
      if (config) this.form.setValue(config.startConfig)
    })
  }
  save() {
    if (this.form.status === 'INVALID') return
    const startConfig = this.form.value
    this.nodeConfigService.save({ startConfig })
  }

  ngOnDestroy() {
    if (this.configSub) this.configSub.unsubscribe()
  }
}
