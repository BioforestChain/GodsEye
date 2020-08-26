import { Component, ViewChild } from '@angular/core'
import { FormControl, FormGroup, FormGroupDirective, Validators } from '@angular/forms'

@Component({
  selector: 'flow-control-config',
  templateUrl: 'flow-control-config.html',
})
export class FlowControlConfig {
  @ViewChild(FormGroupDirective) formDirective
  form = new FormGroup({

  })
  constructor(
  ) {
  }
}
