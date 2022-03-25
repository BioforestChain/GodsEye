import { Component, NgZone, ViewChild } from '@angular/core'
import { FormControl, FormGroup, FormGroupDirective, Validators } from '@angular/forms'
import { ViewWillEnter, LoadingController, ViewWillLeave, NavController, ModalController } from '@ionic/angular'
import { Api } from '@app/app.api'
import { ActivatedRoute } from '@angular/router'
import { SnackBar } from '@helpers/snackbar'
import { AppService, ChainInfo } from '@app/app.service'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { Confirm } from '@helpers/confirm'
import { NodeService } from '@pages/_node/node.service'
import { ModalScheduleConfig } from '../components/modal-schedule-config/modal-schedule-config'
import './node-schedule-add.scss'
import { NODE_MANAGE_DEFAULT_CONFIG } from '@helpers/constants'
import { ModalSyncConfig } from '../components/modal-sync-config/modal-sync-config'
import { transformConfigFromClient, transformConfigFromServer } from '@pages/_node/node-config.helper'
import { GetMinMaxScope } from '@helpers/utils';

@Component({
  selector: 'node-schedule-add',
  templateUrl: 'node-schedule-add.html',
})
export class NodeScheduleAdd implements ViewWillEnter, ViewWillLeave {
  configComponent = [
    { key: 'startConfig', name: '启动配置' },
    { key: 'transactionConfig', name: '事件配置' },
    { key: 'flowControlConfig', name: '访问配置' },
    { key: 'networkConfig', name: '网络配置' },
    { key: 'logConfig', name: '日志配置' },
    { key: 'diskMonitorConfig', name: '磁盘配置' },
    { key: 'otherConfig', name: '其他配置' },
  ]
  minHeight = -56
  maxHeight = 56
  @ViewChild(FormGroupDirective) formDirective
  form = new FormGroup({
    name: new FormControl('', [Validators.required, Validators.maxLength(20), Validators.minLength(2)]),
    height: new FormControl('', [Validators.required, Validators.min(this.minHeight), Validators.max(this.maxHeight)]),
    time: new FormControl('', [Validators.required]),
    nodeIds: new FormControl([]),
    // type: new FormControl(0, [Validators.required]),
  })
  chainInfo: ChainInfo = this.appService.getChainInfo()
  config = {}
  groupId: string = null
  mode /*: 'add' | 'view' | 'edit'*/ = 'view'
  nodes = []
  taskDetail
  loading = false
  getMinMaxScope = GetMinMaxScope;
  constructor(
    private api: Api,
    private route: ActivatedRoute,
    private nav: NavController,
    private snackBar: SnackBar,
    private confirm: Confirm,
    private modal: ModalController,
    private appService: AppService,
    private nodeService: NodeService,
    private zone: NgZone,
    private loadingController: LoadingController
  ) {}
  get title() {
    switch (this.mode) {
      case 'add':
        return '新建任务'
      case 'edit':
        return '编辑任务'
      case 'view':
        return '任务详情'
    }
  }
  _execNodeTouched = false
  get execNodeHasError() {
    return this._execNodeTouched && this.form.controls['nodeIds'].value.length === 0 && this.mode !== 'view'
  }
  _taskTypeTouched = false
  get taskTypeHasError() {
    return this._taskTypeTouched && !this.hasConfig && this.mode !== 'view'
  }
  dateTimeMin = new Date()
  get canSubmit() {
    if (this.mode === 'add') {
      if (this.form.controls['name'].pristine) {
        return false
      }
      if (this.form.controls['height'].pristine) {
        return false
      }
    }
    return this.form.status === 'VALID' && this.form.controls['nodeIds'].value.length > 0 && this.hasConfig
  }
  get hasConfig() {
    return Object.keys(this.config).length > 0
  }
  defaultConfig = NODE_MANAGE_DEFAULT_CONFIG
  async ionViewWillEnter() {
    this.loading = true
    this.mode = this.route.snapshot.paramMap.get('mode')
    Object.keys(this.form.controls).forEach((key) => {
      this.form.controls[key].setErrors(null)
    })
    this.updateHeightRange()
    const userUICache = this.appService.getUserUICache()?.config
    const res = await this.api.getCustomConfig({ gensisBlockSignature: this.chainInfo.gensisBlockSignature, name: 'default' })
    this.loading = false
    if (res.code === 0) {
      if (userUICache && userUICache.version >= res.data.version) {
        this.defaultConfig = userUICache
      } else {
        this.defaultConfig = res.data.config
      }
    } else {
      console.error(`r_${res.code}`)
    }

    if (this.mode === 'add') {
    } else {
      this.groupId = this.route.snapshot.paramMap.get('groupId')
      const res = await this.api.getScheduledTaskTemple({ gensisBlockSignature: this.chainInfo.gensisBlockSignature, groupId: this.groupId })
      this.loading = false
      if (res.code === 0) {
        this.form.setValue({
          name: res.data.name,
          height: res.data.execOn.height,
          time: res.data.execOn.time,
          nodeIds: res.data.nodes.map((item) => item.nodeId),
        })
        this.config = transformConfigFromServer(res.data.args)
        if (this.mode === 'view') {
          this.nodes = res.data.nodes
          this.taskDetail = res.data
          this.form.disable()
        }
      } else {
        this.snackBar.error(`r_${res.code}`)
        this.nav.back()
      }
    }
  }

  ionViewWillLeave() {
    if (this.configModal) this.configModal.dismiss()
    if (this.readConfigModal) this.readConfigModal.dismiss()
    if (this.nodeModal) this.nodeModal.dismiss()
  }
  
  async updateHeightRange() {
    const res = await this.api.getChainInfo({ gensisBlockSignature: this.chainInfo.gensisBlockSignature })
    if (res.code === 0) {
      if (res.data) {
        const { blockPerRound } = res.data.gensisBlock.asset.genesisAsset
        this.minHeight = -1 * blockPerRound + 1
        this.maxHeight = blockPerRound - 1
        this.form.controls['height'].setValidators([Validators.required, Validators.min(this.minHeight), Validators.max(this.maxHeight)])
      }
    }
  }
  configModal
  readConfigModal
  nodeModal
  async showConfigModal(index: number) {
    const item = this.configComponent[index]
    this.configModal = await this.modal.create({
      component: ModalScheduleConfig,
      componentProps: {
        // 没有就给默认配置
        config: this.config[item.key] ? this.config : this.defaultConfig,
        name: item.name,
        key: item.key,
      },
      mode: 'ios',
    })
    await this.configModal.present()
    const { data } = await this.configModal.onWillDismiss()
    this._taskTypeTouched = true
    if (data) Object.assign(this.config, data)
  }
  deleteConfig(index: number) {
    const item = this.configComponent[index]
    delete this.config[this.getConfigKey(item.key)]
  }
  getConfigKey(key) {
    if (key === 'otherConfig') {
      return 'coreForProcess'
    }
    return key
  }
  async openReadConfigModal() {
    if (!this.hasConfig) {
      this.snackBar.info('未设置任何配置')
      return
    }
    this.readConfigModal = await this.modal.create({
      component: ModalScheduleConfig,
      componentProps: {
        // 没有就给默认配置
        config: this.config,
        name: '查看配置',
        mode: 'view',
      },
      mode: 'ios',
    })
    await this.readConfigModal.present()
  }
  async openNodeModal() {
    if (this.mode === 'view') return
    this.nodeModal = await this.modal.create({
      component: ModalSyncConfig,
      componentProps: {
        // 没有就给默认配置
        onlySelectId: true,
        defaultSelectIds: this.form.controls['nodeIds'].value,
      },
      mode: 'ios',
    })
    await this.nodeModal.present()
    const { data } = await this.nodeModal.onWillDismiss()
    this._execNodeTouched = true
    if (data) this.form.controls['nodeIds'].setValue(data)
  }
  
  async submit() {
    if (!this.canSubmit) return
    this.loading = true
    const value = this.form.value
    const params = Object.assign(
      {},
      { ...value },
      { time: new Date(value.time).getTime() },
      { data: transformConfigFromClient(this.config) },
      { gensisBlockSignature: this.chainInfo.gensisBlockSignature }
    )
    if (this.mode === 'add') {
      params.type = 0
      try {
        const res = await this.api.addScheduledTask(params)
        if (res.code === 0) {
          this.snackBar.success('新建任务成功')
          this.nav.back()
        } else {
          throw res
        }
      } catch (res) {
        if (res.code === 10162) {
          this.snackBar.error(`时间已过期，请重新选择时间`)
        } else {
          this.snackBar.error(`r_${res.code}`)
        }
      } finally {
        this.loading = false
      }
    }
    if (this.mode === 'edit') {
      params.groupId = this.groupId
      try {
        const res = await this.api.editScheduledTask(params)
        if (res.code === 0) {
          this.snackBar.success('保存成功')
          this.nav.back()
        } else {
          throw res
        }
      } catch (res) {
        if (res.code === 10162) {
          this.snackBar.error(`时间已过期，请重新选择时间`)
        } else {
          this.snackBar.error(`r_${res.code}`)
        }
      } finally {
        this.loading = false
      }
    }
  }

  deleteOrStopSchedule(content, groupId) {
    const sub = this.confirm
      .open({
        type: 'regular',
        content: `确定要${content}？`,
        btn1: 'cancel',
        btn2: 'confirm',
        // highlight
      })
      .afterClosed()
      .subscribe(async (res) => {
        sub.unsubscribe()
        if (res) this.doDeleteOrStopSchedule(groupId)
      })
  }
  
  async doDeleteOrStopSchedule(groupId: string) {
    this.loading = true
    // 后台判断删除或终止
    const res = await this.api.stopScheduledTask({ gensisBlockSignature: this.chainInfo.gensisBlockSignature, groupId })
    this.loading = false
    if (res.code === 0) {
      this.snackBar.success(`操作成功`)
      this.nav.back()
    } else {
      this.snackBar.error(`r_${res.code}`)
    }
  }
}
