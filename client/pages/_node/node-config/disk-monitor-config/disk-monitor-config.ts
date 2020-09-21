import { Component, ViewChild } from '@angular/core'
import { FormControl, FormGroup, FormGroupDirective, Validators } from '@angular/forms'
import { Subscription } from 'rxjs'
import { NodeConfigService } from '../node-config.service'
import { ConfigForm } from '@helpers/decorators'
import { NodeConfigHelper } from '../node-config-helper'

@Component({
  selector: 'disk-monitor-config',
  templateUrl: 'disk-monitor-config.html',
})
@ConfigForm('diskMonitorConfig')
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

  constructor(private nodeConfigService: NodeConfigService, private helper: NodeConfigHelper) {}
  async ngOnInit() {
    this.configSub = this.nodeConfigService.configObservable.subscribe(config => {
      this.config = config
      this.host = this.nodeConfigService.host
      if (config) {
        const c = JSON.parse(JSON.stringify(config))
        this.helper.setupForm(this.form, c.diskMonitorConfig)
        ;['enable'].forEach(x => {
          this.handleToggleChange(x, this.form.get(x).value)
        })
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
      this.helper.setControlFor(
        this.form,
        x => {
          return x.startsWith('c')
        },
        checked
      )
    }
  }
  save() {
    const diskMonitorConfig = this.form.value
    this.nodeConfigService.save({ diskMonitorConfig })
  }

  ngOnDestroy() {
    if (this.configSub) this.configSub.unsubscribe()
  }
}
