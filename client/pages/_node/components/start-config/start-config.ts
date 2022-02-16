import { Component, Input, OnDestroy, Output, ViewChild, EventEmitter } from '@angular/core'
import { FormControl, FormGroup, FormGroupDirective, Validators } from '@angular/forms'
import { Subscription } from 'rxjs'
import { ModalController } from '@ionic/angular'
import { ModalReqCheckWhiteList } from '../modal-req-check-white-list/modal-req-check-white-list'

@Component({
  selector: 'start-config',
  templateUrl: 'start-config.html',
})
export class StartConfig implements OnDestroy {
  @Input() mode = 'edit'
  @Input() set initConfig(config) {
    this.config = config
    this.initForm()
  }
  initForm() {
    this.form.patchValue(this.config.startConfig)
    this.form.markAsPristine()
    if (this.mode === 'view') this.form.disable()
  }
  @Input() save
  @Input() version
  @ViewChild(FormGroupDirective) formDirective
  form = new FormGroup({
    generateBlockEnable: new FormControl(false),
    remark: new FormControl(''),
    useCheckPoint: new FormControl(false),
    startSystemResourceMonitor:new FormControl(false),
    numberOfReservedCheckPoint: new FormControl(1, [Validators.required]),
    maxChannelNumber: new FormControl(1, [Validators.required]),
    nodeLoadCount: new FormControl(1, [Validators.required]),
    peers: new FormControl([]),
  })
  constructor(
    private modal: ModalController,
    private _modal: ModalController,
  ) {}
  nodeListSub: Subscription
  config
  peersModal
  get enableCheckpoint() {
    return this.form.get('useCheckPoint').value
  }
  get canSubmit() {
    return this.form.status === 'VALID'
  }
  get formValue() {
    return { startConfig: this.form.value }
  }


  ngOnDestroy() {
    if (this.nodeListSub) this.nodeListSub.unsubscribe()
    if (this.peersModal) this.peersModal.dismiss()
  }
  submit() {
    if (!this.canSubmit) return
    this.save(this.formValue)
  }
  async openPeersModal() {
    if (this.mode === 'view') return
    this.peersModal = await this._modal.create({
      component: ModalReqCheckWhiteList,
      componentProps: {
        peers: this.form.controls['peers'].value,
      },
      mode: 'ios',
    })
    await this.peersModal.present()
    const { data } = await this.peersModal.onWillDismiss()
    this.form.controls['peers'].setValue(data)
  }

}
