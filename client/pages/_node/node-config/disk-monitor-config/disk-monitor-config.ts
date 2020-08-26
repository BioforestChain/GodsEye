import { Component, ViewChild } from '@angular/core'
import { FormControl, FormGroup, FormGroupDirective, Validators } from '@angular/forms'

@Component({
  selector: 'disk-monitor-config',
  templateUrl: 'disk-monitor-config.html',
})
export class DiskMonitorConfig {
  @ViewChild(FormGroupDirective) formDirective
  form = new FormGroup({

  })
  constructor(
  ) {
  }
}
