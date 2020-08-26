import { Component, ViewChild } from '@angular/core'
import { FormControl, FormGroup, FormGroupDirective, Validators } from '@angular/forms'

@Component({
  selector: 'log-config',
  templateUrl: 'log-config.html',
})
export class LogConfig {
  @ViewChild(FormGroupDirective) formDirective
  form = new FormGroup({

  })
  constructor(
  ) {
  }
}
