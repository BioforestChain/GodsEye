import { Component, ViewChild } from '@angular/core'
import { FormBuilder, FormControl, FormGroup, FormGroupDirective, Validators } from '@angular/forms'
import { NodeConfigService } from '@pages/_node/node-config/node-config.service'
import { ModalController } from '@ionic/angular'
import { Subscription } from 'rxjs'
import { ModalApiRequestInterface } from '@pages/_node/node-config/modal-api-request-interface/modal-api-request-interface'

@Component({
  selector: 'flow-control-config',
  templateUrl: 'flow-control-config.html',
})
export class FlowControlConfig {
  @ViewChild(FormGroupDirective) formDirective
  form = new FormGroup({
    requestLimit: this.fb.group({
      enable: new FormControl(true),
      count: new FormControl(120, [Validators.required]),
      time: new FormControl(60000, [Validators.required]),
      apiRequestInterface: new FormControl({
        value: {}
      })
    }),
    flowRequestLimit: this.fb.group({
      enable: new FormControl(true),
      count: new FormControl(120, [Validators.required]),
      time: new FormControl(60000, [Validators.required]),
    })
  })
  constructor(
    private nodeConfigService: NodeConfigService,
    private modal: ModalController,
    private fb: FormBuilder,
  ) {
  }
  host
  config
  configSub: Subscription
  peersModal
  async ngOnInit() {
    this.nodeConfigService.configObservable.subscribe(config => {
      this.config = config
      this.host = this.nodeConfigService.host
      if (config) this.form.setValue(config.flowControlConfig)
    })
  }
  save() {
    if (this.form.status === 'INVALID') return
    const flowControlConfig = this.form.value
    this.nodeConfigService.save({ flowControlConfig })
  }
  async openModal() {
    this.peersModal = await this.modal.create({
      component: ModalApiRequestInterface,
      componentProps: {
        apiRequestInterface: {
          '/api/1': 10,
          '/api/2': 10,
          '/api/3': 10
        }/*this.form.controls['peers'].value*/
      },
      mode: 'ios',
    })
    await this.peersModal.present()
  }
  ngOnDestroy() {
    if (this.configSub) this.configSub.unsubscribe()
    if (this.peersModal) this.peersModal.dismiss()
  }
}
