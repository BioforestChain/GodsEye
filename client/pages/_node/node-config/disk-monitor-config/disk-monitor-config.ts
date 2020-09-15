import { Component, ViewChild } from '@angular/core'
import { FormControl, FormGroup, FormGroupDirective, Validators } from '@angular/forms'
import { Subscription } from 'rxjs'
import { NodeConfigService } from '../node-config.service'

@Component({
  selector: 'disk-monitor-config',
  templateUrl: 'disk-monitor-config.html',
})
export class DiskMonitorConfig {
  @ViewChild(FormGroupDirective) formDirective
  form = new FormGroup({
    enable: new FormControl(true),
    checkInterval: new FormControl(1, [Validators.required, Validators.min(1)]),
    clearWhenFreeSpaceLowerThan: new FormControl(1, [Validators.required, Validators.min(1), Validators.max(100)]),
  })
  host
  config
  configSub: Subscription
  get canSubmit() {
    return this.form.status === 'VALID'
  }

  constructor(private nodeConfigService: NodeConfigService) {}
  async ngOnInit() {
    this.nodeConfigService.configObservable.subscribe(config => {
      this.config = config
      this.host = this.nodeConfigService.host
      if (config) {
        const c = JSON.parse(JSON.stringify(config))
        this.setupForm(c.diskMonitorConfig)
      }
    })
  }
  get enableAutoClear() {
    return this.form.get('enable').value
  }
  set enableAutoClear(v) {
    this.handleToggleChange('enable', v)
  }
  handleToggleChange(name: string, checked) {
    if (name === 'enable') {
      this.setControlFor(
        this.form,
        x => {
          return x.startsWith('c')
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
  setupForm(config) {
    Object.keys(config).forEach(k => {
      if (!this.form.controls[k]) {
        delete config[k]
      }
    })
    this.form.setValue(config)
  }
  save() {
    if (this.form.status === 'INVALID') return
    const diskMonitorConfig = this.form.value
    this.nodeConfigService.save({ diskMonitorConfig })
  }

  ngOnDestroy() {
    if (this.configSub) this.configSub.unsubscribe()
  }
}
