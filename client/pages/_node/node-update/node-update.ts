import { Component } from '@angular/core'
import './node-update.scss'
import { ViewWillEnter, LoadingController, ViewWillLeave, NavController } from '@ionic/angular'
import { Api } from '@app/app.api'
import { ActivatedRoute } from '@angular/router'
import { SnackBar } from '@helpers/snackbar'
import { AppService } from '@app/app.service'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { Confirm } from '@helpers/confirm'
import { NodeService, NodeDetail } from '@pages/_node/node.service'
import { NODE_LIST_TYPE } from '@helpers/constants'
import socket from 'socket.io-client'
import { cryptoSha256 } from '@helpers/utils'
import { NodeUpdateHelper, NodeUpdateInfo } from '../node-update-helper'
const PROGRESS_CODES = {
  P01: '关闭节点服务',
  P02: '备份原程序',
  P03: '安装新程序',
  P04: '重启节点服务',
  P05: '升级成功',

  P06: '升级出错，回退原版本',
  P07: '回退原版本',
  P08: '回退成功',
  P09: '升级出错,重启节点服务',
  P10: '升级出错,关闭节点服务',
}
interface NodeInfo extends NodeUpdateInfo {
  selected: boolean
}
@Component({
  selector: 'node-update',
  templateUrl: 'node-update.html',
})
export class NodeUpdate implements ViewWillEnter, ViewWillLeave {
  constructor(
    private api: Api,
    private route: ActivatedRoute,
    private nav: NavController,
    private snackBar: SnackBar,
    private confirm: Confirm,
    private appService: AppService,
    private nodeService: NodeService,
    private nodeUpdateHelper: NodeUpdateHelper,
    private loadingController: LoadingController
  ) {}
  chainInfo = this.appService.getChainInfo()
  nodeList: NodeInfo[]
  nodeListSub
  statusObject = {
    unstarted: '未开始',
    connect:'连接中',
    download: '下载中',
    update: '更新中',
    success: '更新成功',
    fail: '更新失败',
  }
  statusChecked = false
  isUpdating(node: NodeInfo) {
    return ['connect', 'download', 'update'].includes(node.upgradeStatus)
  }
  getUpgradeStatus(item: NodeInfo){
    let statusMsg  = this.statusObject[item.upgradeStatus]
    if(item.upgradeStatus==='fail'){
      statusMsg+=` > ${item.failedReason}`
    }
    return statusMsg
  }
  async ionViewWillEnter() {
    this.nodeListSub = this.nodeService.nodeListObservable.subscribe((nodeList) => {
      if (this.statusChecked) {
        // 不更新节点列表，否则会造成重复更新。 暂时用这个解决办法
        return
      }
      this.statusChecked = true
      this.nodeList = nodeList
        .filter((item) => item.hasUpdate === true)
        .map((x) => ({ ...x, progress: 0, selected: false, upgradeStatus: 'unstarted' } as NodeInfo))

      const updatePorts = this.appService.getPortConfig()

      this.nodeList.forEach(async (x) => {
        console.log(`checking status for ${x.hostname}`)
        if (!updatePorts[x._id]) {
          await this.nodeService.setUpdatePortForNode(x._id)
        }
        const updateServicePort = updatePorts[x._id]
        if (!updateServicePort) {
          x.upgradeStatus = 'fail'
          x.failedReason = '获取节点升级服务失败'
          return
        }
        const ret = await this.nodeUpdateHelper.checkStatus(x, updateServicePort)
        x.channel = ret.channel
        if (ret.updating) {
          x.upgradeStatus = 'update'
          await this.nodeUpdateHelper.update(x)
        }
      })
    })
  }
  ionViewWillLeave() {
    this.statusChecked = false
    this.nodeList &&
      this.nodeList.forEach((x) => {
        if (x.channel !== undefined) {
          this.nodeUpdateHelper.close(x.channel)
        }
      })
    if (this.nodeListSub) this.nodeListSub.unsubscribe()
    this.nodeService.updateNodeList()
  }
  get allLength() {
    return this.nodeList.filter((item) => !this.isUpdating(item) && item.upgradeStatus !== 'success').length
  }
  get selectLength() {
    return this.nodeList.filter((item) => item.selected === true && !this.isUpdating(item) && item.upgradeStatus !== 'success').length
  }
  get selectAllState() {
    return this.selectLength > 0 && this.selectLength === this.allLength
  }
  set selectAllState(flag) {
    this.nodeList.forEach((item) => {
      if (!this.isUpdating(item)) {
        item.selected = flag
      }
    })
  }
  submit() {
    const list = this.nodeList
    this.nodeList
      .filter((x) => x.selected === true && !this.isUpdating(x)) // 选中并且没有在更新的
      .forEach((x) => {
        this.nodeUpdateHelper.update(x, {
          success: (node) => {
            const index = list.findIndex((x) => x.hostname === node.hostname)
            if (index >= 0) {
              setTimeout(() => {
                list.splice(index, 1)
              }, 3000)
            }
          },
        })
      })
  }
}
