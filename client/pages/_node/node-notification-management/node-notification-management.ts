import { Component, ViewChild } from '@angular/core'
import { ViewWillEnter } from '@ionic/angular'
import { FormGroupDirective, FormGroup, FormControl, Validators } from '@angular/forms'
import './node-notification-management.scss'
@Component({
  selector: 'node-notification-management',
  templateUrl: 'node-notification-management.html',
})
export class NodeNotificationManagement implements ViewWillEnter {
  @ViewChild(FormGroupDirective) formDirective
  constructor() {}
  ionViewWillEnter() {}
  fields = [
    { type: 'input', disabled: false, class: ['item-input'], label: 'CPU占用率达X%', field: 'cpu', name: 'CPU占用率', unit: '%' },
    { type: 'input', disabled: false, class: ['item-input'], label: '硬盘占用率达X%', field: 'disk', name: '硬盘占用率', unit: '%' },
    { type: 'input', disabled: false, class: ['item-input'], label: '内存占用率达X%', field: 'memory', name: '内存占用率', unit: '%' },
    { type: 'input', disabled: false, class: ['item-input'], label: '区块落后数达', field: 'missedBlock', name: '区块落后数', unit: '块' },
    { type: 'toggle', disabled: false, class: ['item-toggle'], label: '邮件通知', field: 'enableMailNotification', onChange: this.handleToggle.bind(this) },
    { type: 'input', disabled: false, class: ['item-input'], label: '发送邮件周期', field: 'mailSendInterval', name: '发送邮件周期', unit: 'H' },
  ]
  handleToggle(field: string, e) {
    if (field === 'enableMailNotification') {
      this.fields.find(x => x.field === 'mailSendInterval').disabled = !e.detail.checked
    }
  }
  form = new FormGroup({
    cpu: new FormControl(90, [Validators.required, Validators.min(1), Validators.max(100)]),
    disk: new FormControl(90, [Validators.required, Validators.min(1), Validators.max(100)]),
    memory: new FormControl(90, [Validators.required, Validators.min(1), Validators.max(100)]),
    missedBlock: new FormControl(5, [Validators.required, Validators.min(1), Validators.max(100)]),
    enableMailNotification: new FormControl(true, [Validators.required]),
    mailSendInterval: new FormControl(5, [Validators.required, Validators.min(1), Validators.max(48)]),
  })
}
