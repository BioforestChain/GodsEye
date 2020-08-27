import { Component, ViewChild } from '@angular/core'
import { FormControl, FormGroup, FormGroupDirective, Validators } from '@angular/forms'
import { NodeConfigService } from '@pages/_node/node-config/node-config.service'

@Component({
  selector: 'start-config',
  templateUrl: 'start-config.html',
})
export class StartConfig {
  @ViewChild(FormGroupDirective) formDirective
  form = new FormGroup({
    generateBlockEnable: new FormControl(true),
    remark: new FormControl('11', [Validators.required]),
    useCheckPoint: new FormControl(true),
    numberOfReservedCheckPoint: new FormControl(7, [Validators.required]),
    maxChannelNumber: new FormControl(120, [Validators.required]),
  })
  constructor(
    private nodeConfigService: NodeConfigService
  ) {
  }
}
