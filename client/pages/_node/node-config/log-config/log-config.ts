import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core'
import { FormControl, FormGroup, FormGroupDirective, Validators } from '@angular/forms'
import { NodeConfigService } from '@pages/_node/node-config/node-config.service'
import { Subscription } from 'rxjs'
import { ConfigForm } from '@helpers/decorators'
import { NodeConfigHelper } from '../node-config-helper'

@Component({
  selector: 'log-config',
  templateUrl: 'log-config.html',
})
@ConfigForm('logConfig')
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
    fileLogLimit: new FormControl(100, [Validators.required, Validators.min(10), Validators.max(200)]),
    fileLogBackup: new FormControl(60, [Validators.required, Validators.min(1), Validators.max(200)]),
    fileLogDaysToKeep: new FormControl(30, [Validators.required, Validators.min(1), Validators.max(60)]),
  })
  get canSubmit() {
    return this.form.status === 'VALID'
  }
  host
  config
  configSub: Subscription
  constructor(private nodeConfigService: NodeConfigService, private helper: NodeConfigHelper) {}
  get enableLogAutoClear() {
    return this.form.get('fileLogDateExpire').value
  }
  set enableLogAutoClear(v) {
    this.handleToggleChange('fileLogDateExpire', v)
  }
  handleToggleChange(name: string, checked) {
    if (name === 'fileLogDateExpire') {
      this.helper.setControlFor(
        this.form,
        x => {
          return ['fileLogLimit', 'fileLogBackup', 'fileLogDaysToKeep'].includes(x)
        },
        checked
      )
    }
  }

  async ngOnInit() {
    this.configSub = this.nodeConfigService.configObservable.subscribe(config => {
      this.config = config
      this.host = this.nodeConfigService.host
      if (config) {
        this.helper.setupForm(this.form, config.logConfig)
        ;['fileLogDateExpire'].forEach(x => {
          this.handleToggleChange(x, this.form.get(x).value)
        })
      }
    })
  }
  ngOnDestroy() {
    if (this.configSub) this.configSub.unsubscribe()
  }
  save() {
    const logConfig = this.form.value
    this.nodeConfigService.save({ logConfig })
  }
}
