import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core'
import { FormControl, FormGroup, FormGroupDirective, Validators } from '@angular/forms'
import { Subscription } from 'rxjs'
import { NodeConfigService } from '../node-config.service'
import { ModalController } from '@ionic/angular'
import { ModalReqCheckWhiteList } from '../modal-req-check-white-list/modal-req-check-white-list'
import { NodeConfigHelper } from '../node-config-helper'
import { ConfigForm } from '@helpers/decorators'
import { NODE_LIST_TYPE } from '@helpers/constants'
import { NodeService } from '@pages/_node/node.service'

@Component({
  selector: 'start-config',
  templateUrl: 'start-config.html',
})
@ConfigForm('startConfig')
export class StartConfig implements OnInit, OnDestroy {
  @ViewChild(FormGroupDirective) formDirective
  form = new FormGroup({
    generateBlockEnable: new FormControl(false),
    remark: new FormControl(''),
    useCheckPoint: new FormControl(false),
    numberOfReservedCheckPoint: new FormControl(1, [Validators.required]),
    maxChannelNumber: new FormControl(1, [Validators.required]),
    peers: new FormControl([]),
  })
  // peers=[]
  constructor(
    private nodeConfigService: NodeConfigService,
    private modal: ModalController,
    private helper: NodeConfigHelper,
    private nodeService: NodeService
  ) {}
  host
  config
  configSub: Subscription
  nodeListSub: Subscription
  peersModal
  nodeDetail
  get enableCheckpoint() {
    return this.form.get('useCheckPoint').value
  }
  set enableCheckpoint(v) {
    this.handleToggleChange('useCheckPoint', v)
  }
  get canSubmit() {
    return this.form.status === 'VALID'
  }
  handleToggleChange(name: string, checked) {
    switch (name) {
      case 'useCheckPoint':
        {
          this.helper.setControlFor(this.form, x => x === 'numberOfReservedCheckPoint', checked)
        }
        break
    }
  }
  async ngOnInit() {
    this.nodeListSub = this.nodeService.nodeListObservable.subscribe(nodeList => {
      this.host = this.nodeConfigService.host
      this.nodeDetail = nodeList.find(item => {
        return item.hostname === this.host
      })
    })
    this.configSub = this.nodeConfigService.configObservable.subscribe(config => {
      this.config = config
      this.host = this.nodeConfigService.host
      console.log(this.host)
      if (config) {
        this.helper.setupForm(this.form, config.startConfig)
        ;['useCheckPoint'].forEach(x => {
          this.handleToggleChange(x, this.form.get(x).value)
        })
      }
    })
  }
  save() {
    const startConfig = this.form.value
    this.nodeConfigService.save({ startConfig })
  }
  async openPeersModal() {
    this.peersModal = await this.modal.create({
      component: ModalReqCheckWhiteList,
      componentProps: {
        peers: this.form.controls['peers'].value,
      },
      mode: 'ios',
    })
    await this.peersModal.present()
    const { data } = await this.peersModal.onWillDismiss()
    this.form.controls['peers'].setValue(data)
    //this.peers=data
  }
  ngOnDestroy() {
    if (this.nodeListSub) this.nodeListSub.unsubscribe()
    if (this.configSub) this.configSub.unsubscribe()
    if (this.peersModal) this.peersModal.dismiss()
  }
}
