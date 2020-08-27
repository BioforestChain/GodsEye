import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core'
import { FormControl, FormGroup, FormGroupDirective, Validators } from '@angular/forms'
import { NodeConfigService } from '@pages/_node/node-config/node-config.service'
import { Subscription } from 'rxjs'

@Component({
  selector: 'log-config',
  templateUrl: 'log-config.html',
})
export class LogConfig implements OnInit, OnDestroy {
  loggerLevelOptions = [
    { label: 'info', value: 1 },
    { label: 'warn', value: 2 },
    { label: 'error', value: 3 },
  ]
  @ViewChild(FormGroupDirective) formDirective
  form = new FormGroup({
    consoleLogLevel: new FormControl(1),
    fileLogLevel: new FormControl(1),
    fileLogDateExpire: new FormControl(true),
    fileLogLimit: new FormControl(1, [Validators.required]),
    fileLogBackup: new FormControl(1, [Validators.required]),
    fileLogDaysToKeep: new FormControl(1, [Validators.required]),
  })
  host
  config
  configSub: Subscription
  get fileLogDateExpire() {
    try {
      return this.form.controls['fileLogDateExpire'].value
    } catch (e) {
      return false
    }
  }
  constructor(
    private nodeConfigService: NodeConfigService,
  ) {
  }
  async ngOnInit() {
    this.nodeConfigService.configObservable.subscribe(config => {
      this.config = config
      this.host = this.nodeConfigService.host
      if (config) this.form.setValue(config.logConfig)
    })
  }
  ngOnDestroy() {
    if (this.configSub) this.configSub.unsubscribe()
  }
  save() {
    if (this.form.status === 'INVALID') return
    const logConfig = this.form.value
    this.nodeConfigService.save({ logConfig })
  }
}
