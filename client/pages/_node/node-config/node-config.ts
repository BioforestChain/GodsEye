import { Component, ViewChild } from '@angular/core'
import { LoadingController, ModalController, NavController, ViewWillEnter, ViewWillLeave } from '@ionic/angular'
import { NodeService } from '@pages/_node/node.service'
import { ActivatedRoute, Router } from '@angular/router'
import { Confirm } from '@helpers/confirm'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { Api } from '@app/app.api'
import { AppService } from '@app/app.service'
import { SnackBar } from '@helpers/snackbar'
import { AnimationDuration, NODE_MANAGE_DEFAULT_CONFIG } from '@helpers/constants'
import { transformConfigFromClient, transformConfigFromServer } from '../node-config.helper'
import { ModalSyncConfig } from '../components/modal-sync-config/modal-sync-config'
import './node-config.scss'

@Component({
  selector: 'node-config',
  templateUrl: 'node-config.html',
})
export class NodeConfig implements ViewWillEnter, ViewWillLeave {
  animationDuration = AnimationDuration
  constructor(
    private nodeService: NodeService,
    private modal: ModalController,
    private route: ActivatedRoute,
    private confirm: Confirm,
    private appService: AppService,
    private snackBar: SnackBar,
    private api: Api,
    private nav: NavController,
    private loadingController: LoadingController
  ) {
    this.saveConfig = this.saveConfig.bind(this)
  }
  @ViewChild('start') _start
  @ViewChild('flow') _flow
  @ViewChild('network') _network
  @ViewChild('log') _log
  @ViewChild('transaction') _transaction
  @ViewChild('disk') _disk
  @ViewChild('other') _other
  chainInfo = this.appService.getChainInfo()
  configForms
  needsConfirm = ['startConfig', 'networkConfig', 'logConfig', 'coreForProcess']
  config = NODE_MANAGE_DEFAULT_CONFIG
  node
  tabSelectedIndex: number = 0
  nodeListSub
  loading = false

  async ionViewWillEnter() {
    this.configForms = [this._start, this._transaction, this._flow, this._network, this._log, this._disk, this._other]
    const id = this.route.snapshot.paramMap.get('id')
    if (id !== 'null') {
      this.nodeListSub = this.nodeService.nodeListObservable.subscribe((list) => {
        let init = false
        if (!this.node) {
          init = true
        }
        const node = list.find((x) => x._id === id)
        if (node) {
          this.node = node
          if (init) {
            console.log(`init ${this.node.hostname} config`)
            this.initNodeConfig()
          }
        }
      })
    } else {
      this.initNodeConfig()
    }
  }
  ionViewWillLeave() {
    if (this.nodeListSub) this.nodeListSub.unsubscribe()
    window.closeHint()
  }
  async initNodeConfig() {
    this.loading = true
    if (this.node) {
      const res = await this.api.getSystemConfigInfoDetail({
        hostname: this.node.hostname,
        gensisBlockSignature: this.chainInfo.gensisBlockSignature,
        data: { verifyType: '001', verifyKey: '' },
      })
      this.loading = false
      if (res.code === 0 && res.data.success) {
        this.config = res.data.data
      } else {
        if (res.code === 0) {
          this.snackBar.error(res.data.message || '无法获取节点配置')
        } else {
          this.snackBar.error(`r_${res.code}`)
        }
        this.nav.back()
      }
    } else {
      const userUICache = this.appService.getUserUICache()?.config
      const res = await this.api.getCustomConfig({ gensisBlockSignature: this.chainInfo.gensisBlockSignature, name: 'default' })
      this.loading = false
      if (res.code === 0) {
        // 判断本地版本和远程默认版本谁是新的，如果远程是新的就保存到本地
        if (userUICache && userUICache.version >= res.data.version) {
          this.config = userUICache
        } else {
          res.data.config.version = res.data.version
          this.appService.setUserUICache({ config: res.data.config })
          this.config = res.data.config
        }
      } else {
        this.snackBar.error(`r_${res.code}`)
        if (userUICache) {
          this.config = userUICache
        } else {
          this.nav.back()
        }
      }
    }
    // 处理拿到的配置
    this.config = transformConfigFromServer(this.config)
  }
  async back() {
    const res = await this.changeTab()
    if (res) this.nav.back()
  }
  async saveConfig(configEmu) {
    this.loading = true
    const config = transformConfigFromClient(configEmu)
    let errorMessage
    if (this.node) {
      const res = await this.api.setSystemConfig({ hostnames: [this.node.hostname], gensisBlockSignature: this.chainInfo.gensisBlockSignature, config })
      if (res.code !== 0) {
        errorMessage = `r_${res.code}`
      } else if (res.data.successCount !== 1) {
        errorMessage = res.data.failInfo[0].message || '设置失败'
      }
    } else {
      // 保存到本地，不调接口了
      this.appService.setUserUICache({ config: Object.assign(this.config, config) })
      // const res = await this.api.setCustomConfig({ gensisBlockSignature: this.chainInfo.gensisBlockSignature, name: 'default', config })
      // if (res.code !== 0) {
      //   errorMessage = `r_${res.code}`
      // }
    }
    this.loading = false
    if (errorMessage) {
      this.snackBar.error(errorMessage)
    } else {
      this.initNodeConfig()
      if (this.needsConfirm.find((item) => configEmu.hasOwnProperty(item))) {
        this.confirm
          .open({
            type: 'regular',
            btn2: '确定',
            content: '部分参数需节点重启后才可生效。',
            title: '保存成功！',
          })
          .afterClosed()
      } else {
        this.snackBar.success('配置成功')
      }
    }
  }
  async changeTab(index?) {
    if (index === this.tabSelectedIndex) return true
    const content = this.configForms[this.tabSelectedIndex]
    if (content.form.dirty) {
      const res = await this.confirm
        .open({
          type: 'regular',
          content: '当前页面信息未保存，是否放弃修改内容？',
          btn1: '取消',
          btn2: '确定',
        })
        .afterClosed()
        .toPromise()
      if (!res) {
        return false
      }
    }
    if (index !== undefined) {
      content.initForm()
      if (index !== -1) {
        this.tabSelectedIndex = index
      }
    }
    return true
  }
  syncConfigModal
  async openSyncConfigModal() {
    // 重新取一遍数据 = =，因为不是界面上的数据不要发给矿机
    const config = {}
    this.configForms.forEach((item) => {
      Object.assign(config, item.formValue)
    })
    const res = await this.changeTab(-1)
    if (res) {
      this.syncConfigModal = await this.modal.create({
        component: ModalSyncConfig,
        componentProps: {
          config,
          host: this.node?.hostname,
        },
      })
      await this.syncConfigModal.present()
    }
  }
}
