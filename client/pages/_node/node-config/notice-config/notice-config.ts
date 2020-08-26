import { Component, ViewChild } from '@angular/core'
import { FormControl, FormGroup, FormGroupDirective, Validators } from '@angular/forms'

@Component({
  selector: 'notice-config',
  templateUrl: 'notice-config.html',
})
export class NoticeConfig {
  @ViewChild(FormGroupDirective) formDirective
  form = new FormGroup({

  })
  constructor(
  ) {
  }
}
