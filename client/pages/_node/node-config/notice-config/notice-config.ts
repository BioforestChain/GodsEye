import { Component, ViewChild } from '@angular/core'
import { FormControl, FormGroup, FormGroupDirective, Validators, FormBuilder } from '@angular/forms'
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
    enable: new FormControl(false),
    sendIntervalTime: new FormControl(1, [Validators.required, Validators.min(1), Validators.max(24)]),
    email: new FormControl(1, [Validators.required, Validators.pattern(emailReg)]),
    sendCondition:this.fb.group({
      usageCPU: new FormControl(90, [Validators.required, Validators.min(0), Validators.max(100)]),
      usageDisk: new FormControl(90, [Validators.required, Validators.min(0), Validators.max(100)]),
      usageMemory: new FormControl(90, [Validators.required, Validators.min(0), Validators.max(100)]),
      missedBlocks: new FormControl(90, [Validators.required, Validators.min(1)]),
    })
    
  })
  host
  config
  configSub: Subscription
  get canSubmit() {
    return this.form.status === 'VALID'
  }
  constructor(private nodeConfigService: NodeConfigService, private fb: FormBuilder) {}
  async ngOnInit() {
    this.nodeConfigService.configObservable.subscribe(config => {
      this.config = config
      const c = JSON.parse(JSON.stringify(config))
      this.host = this.nodeConfigService.host

      if (c) {
        if (!c.email) {
          c.email = ''
        }
        this.setupForm(this.form, c.noticeConfig)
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
  setupForm(f, config) {
    Object.keys(config).forEach(k => {
      const fg = f.get(k)
      if (!fg) {
        delete config[k]
      } else if (fg instanceof FormGroup) {
        this.setupForm(fg, config[k])
      }
    })
    f.setValue(config)
  }
  save() {
    if (this.form.status === 'INVALID') return
    const config = this.form.value
    this.nodeConfigService.save(config)
  }

  ngOnDestroy() {
    if (this.configSub) this.configSub.unsubscribe()
  }
}
