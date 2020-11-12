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

  handleToggle(field: string, e) {}
  form = new FormGroup({
    cpu: new FormControl(90, [Validators.required, Validators.min(1), Validators.max(100)]),
    disk: new FormControl(90, [Validators.required, Validators.min(1), Validators.max(100)]),
    memory: new FormControl(90, [Validators.required, Validators.min(1), Validators.max(100)]),
    missedBlock: new FormControl(5, [Validators.required, Validators.min(1), Validators.max(100)]),
    enableMailNotification: new FormControl(true, [Validators.required]),
    mailSendInterval: new FormControl(5, [Validators.required, Validators.min(1), Validators.max(48)]),
  })
}
