import { Component, ViewChild } from '@angular/core'
import { FormControl, FormGroup, FormGroupDirective, Validators, FormBuilder } from '@angular/forms'
import { NodeConfigService } from '../node-config.service'
import { Subscription } from 'rxjs'
import { emailReg } from '@helpers/utils'
import { ConfigForm } from '@helpers/decorators'
import { NodeConfigHelper } from '../node-config-helper'

@Component({
  selector: 'notice-config',
  templateUrl: 'notice-config.html',
})
@ConfigForm('noticeConfig')
export class NoticeConfig {
  @ViewChild(FormGroupDirective) formDirective
  form = new FormGroup({
    enable: new FormControl(false),
    sendIntervalTime: new FormControl(1, [Validators.required, Validators.min(1), Validators.max(24)]),
    email: new FormControl('', [Validators.required, Validators.pattern(emailReg)]),
    sendCondition: this.fb.group({
      usageCPU: new FormControl(90, [Validators.required, Validators.min(1), Validators.max(100)]),
      usageDisk: new FormControl(90, [Validators.required, Validators.min(1), Validators.max(100)]),
      usageMemory: new FormControl(90, [Validators.required, Validators.min(1), Validators.max(100)]),
      missedBlocks: new FormControl(3, [Validators.required, Validators.min(1),Validators.max(100)]),
    }),
  })
  host
  config
  configSub: Subscription
  get canSubmit() {
    return this.form.status === 'VALID'
  }
  constructor(private nodeConfigService: NodeConfigService, private fb: FormBuilder, private helper: NodeConfigHelper) {}
  async ngOnInit() {
    this.configSub = this.nodeConfigService.configObservable.subscribe(config => {
      this.config = config
      const c = JSON.parse(JSON.stringify(config))
      this.host = this.nodeConfigService.host

      if (c) {
        if (!c.email) {
          c.email = ''
        }
        this.helper.setupForm(this.form, c.noticeConfig)
        ;['enable'].forEach(x => {
          this.handleToggleChange(x, this.form.get(x).value)
        })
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
      this.helper.setControlFor(
        this.form,
        x => {
          return x.startsWith('sendCondition') || x === 'email'
        },
        checked
      )
    }
  }
  save() {
    const noticeConfig = this.form.value
    this.nodeConfigService.save({ noticeConfig })
  }

  ngOnDestroy() {
    if (this.configSub) this.configSub.unsubscribe()
  }
}
