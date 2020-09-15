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
   get canSubmit() {
    return this.form.status === 'VALID'
  }
  host
  config
  configSub: Subscription
  constructor(private nodeConfigService: NodeConfigService) {}
  get enableLogAutoClear() {
    return this.form.get('fileLogDateExpire').value
  }
  set enableLogAutoClear(v) {
    this.handleToggleChange('fileLogDateExpire', v)
  }
  handleToggleChange(name: string, checked) {
    if (name === 'fileLogDateExpire') {
      this.setControlFor(
        this.form,
        x => {
          return ['fileLogLimit', 'fileLogBackup', 'fileLogDaysToKeep'].includes(x)
        },
        checked
      )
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
