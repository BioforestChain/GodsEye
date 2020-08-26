import { Component, ViewChild } from '@angular/core'
import { FormControl, FormGroup, FormGroupDirective, Validators } from '@angular/forms'

@Component({
  selector: 'other-config',
  templateUrl: 'other-config.html',
})
export class OtherConfig {
  @ViewChild(FormGroupDirective) formDirective
  form = new FormGroup({

  })
  constructor(
  ) {
  }
}
