import { Component, ViewChild } from '@angular/core'
import './node-schedule-add.scss'
import { ViewWillEnter, LoadingController, ViewWillLeave, NavController, ModalController } from '@ionic/angular'
import { Api } from '@app/app.api'
import { ActivatedRoute } from '@angular/router'
import { SnackBar } from '@helpers/snackbar'
import { AppService, ChainInfo } from '@app/app.service'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { Confirm } from '@helpers/confirm'
import { NodeService } from '@pages/_node/node.service'
import { FormControl, FormGroup, FormGroupDirective, Validators } from '@angular/forms'
import { StartConfig } from '@pages/_node/node-config/start-config/start-config'
import { TransactionConfig } from '@pages/_node/node-config/transaction-config/transaction-config'
import { FlowControlConfig } from '@pages/_node/node-config/flow-control-config/flow-control-config'
import { NetworkConfig } from '@pages/_node/node-config/network-config/network-config'
import { LogConfig } from '@pages/_node/node-config/log-config/log-config'
import { DiskMonitorConfig } from '@pages/_node/node-config/disk-monitor-config/disk-monitor-config'
import { OtherConfig } from '@pages/_node/node-config/other-config/other-config'
import { ModalApiRequestInterface } from '@pages/_node/node-config/modal-api-request-interface/modal-api-request-interface'

@Component({
  selector: 'node-schedule-add',
  templateUrl: 'node-schedule-add.html',
})
export class NodeScheduleAdd implements ViewWillEnter, ViewWillLeave {
  configComponent = [
    { key: 'StartConfig', component: StartConfig, name: '启动配置' },
    { key: 'TransactionConfig', component: TransactionConfig, name: '事件配置' },
    { key: 'FlowControlConfig', component: FlowControlConfig, name: '访问配置' },
    { key: 'NetworkConfig', component: NetworkConfig, name: '网络配置' },
    { key: 'LogConfig', component: LogConfig, name: '日志配置' },
    { key: 'DiskMonitorConfig', component: DiskMonitorConfig, name: '磁盘配置' },
    { key: 'OtherConfig', component: OtherConfig, name: '其他配置' },
  ]
  @ViewChild(FormGroupDirective) formDirective
  form = new FormGroup({
    name: new FormControl('', [Validators.required, Validators.maxLength(20), Validators.minLength(2)]),
    height: new FormControl('', [Validators.required, Validators.min(1)]),
    time: new FormControl('', [Validators.required]),
    nodeIds: new FormControl([]),
    type: new FormControl(0, [Validators.required]),
  })
  chainInfo: ChainInfo = this.appService.getChainInfo()
  config = { StartConfig: {} }
  constructor(
    private api: Api,
    private route: ActivatedRoute,
    private nav: NavController,
    private snackBar: SnackBar,
    private confirm: Confirm,
    private modal: ModalController,
    private appService: AppService,
    private nodeService: NodeService,
    private loadingController: LoadingController
  ) {
    this.saveConfig = this.saveConfig.bind(this)
  }
  get canSubmit() {
    return this.form.status === 'VALID'
  }
  ionViewWillEnter() {
  }

  ionViewWillLeave() {
  }
  configModal
  async showConfigModal(index: number) {
    const item = this.configComponent[index]
    this.configModal = await this.modal.create({
      component: item.component,
      componentProps: {
        config: this.config,
        save: this.saveConfig,
        isModal: true,
      },
      mode: 'ios',
    })
    await this.configModal.present()
    const { data } = await this.configModal.onWillDismiss()
  }
  saveConfig(config) {
    debugger
  }
  deleteConfig(index: number) {

  }
  @asyncLoadingGenerator()
  async submit() {
    if (!this.canSubmit) return
    const value = this.form.value
    console.log(value)
  }
  openNodeModal() {}
}
