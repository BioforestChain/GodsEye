import { Component, ViewChild } from '@angular/core'
import { FormControl, FormGroup, FormGroupDirective, Validators } from '@angular/forms'
import { NodeConfigService } from '../node-config.service'
import { Subscription } from 'rxjs'
import { emailReg } from '@helpers/utils'

@Component({
  selector: 'notice-config',
  templateUrl: 'notice-config.html',
})
export class NoticeConfig {
  @ViewChild(FormGroupDirective) formDirective
  form = new FormGroup({
    enable: new FormControl(true),
    sendIntervalTime: new FormControl(1, [Validators.min(1), Validators.max(24)]),
    email: new FormControl(1, [Validators.pattern(emailReg)]),
    sendCondition_usageCPU: new FormControl(90, [Validators.min(0), Validators.max(100)]),
    sendCondition_usageDisk: new FormControl(90, [Validators.min(0), Validators.max(100)]),
    sendCondition_usageMemory: new FormControl(90, [Validators.min(0), Validators.max(100)]),
    sendCondition_missedBlocks: new FormControl(90, [Validators.min(1)]),
  })
  host
  config
  configSub: Subscription

  constructor(private nodeConfigService: NodeConfigService) {}
  async ngOnInit() {
    this.nodeConfigService.configObservable.subscribe(config => {
      this.config = config
      const c = JSON.parse(JSON.stringify(config))
      this.host = this.nodeConfigService.host

      if (c) {
        if (!c.email) {
          c.email = ''
        }
        this.setupForm(c.noticeConfig)
      }
    })
  }
  get enable() {
    return this.form.get('enable').value
  }
  set enable(v) {
    this.handleToggleChange('enable', v)
  }
  handleToggleChange(name: string, checked) {
    if (name === 'enable') {
      this.setControlFor(
        this.form,
        x => {
          return x.startsWith('sendCondition') || x === 'email'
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
    Object.keys(config.sendCondition).forEach(k => {
      config[`sendCondition_${k}`] = config.sendCondition[k]
    })
    delete config.sendCondition
    Object.keys(config).forEach(k => {
      if (!this.form.controls[k]) {
        delete config[k]
      }
    })
    this.form.setValue(config)
  }
  getTransformedValue() {
    const value = this.form.value
    const sendCondition = {}
    Object.keys(value)
      .filter(x => x.startsWith('sendCondition_'))
      .forEach(k => {
        const f = k.replace('sendCondition_', '')
        sendCondition[f] = value[k]
        delete value[k]
      })
    value.sendCondition = sendCondition

    return value
  }
  save() {
    if (this.form.status === 'INVALID') return
    const noticeConfig = this.getTransformedValue()
    this.nodeConfigService.save({ noticeConfig })
  }

  ngOnDestroy() {
    if (this.configSub) this.configSub.unsubscribe()
  }
}
