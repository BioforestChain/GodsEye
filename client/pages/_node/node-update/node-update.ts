import { Component } from '@angular/core'
import './node-update.scss'
import { ViewWillEnter, LoadingController, ViewWillLeave, NavController } from '@ionic/angular'
import { Api } from '@app/app.api'
import { ActivatedRoute } from '@angular/router'
import { SnackBar } from '@helpers/snackbar'
import { AppService } from '@app/app.service'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { Confirm } from '@helpers/confirm'
import { NodeService } from '@pages/_node/node.service'
import { NODE_LIST_TYPE } from '@helpers/constants'
import socket from 'socket.io-client'
import { cryptoSha256 } from '@helpers/utils'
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
type UpgradeStatus = 'unstarted' | 'download' | 'update' | 'success' | 'fail' //更新状态
interface NodeInfo {
  upgradeStatus: UpgradeStatus
  updating: boolean
  selected: boolean
  progress: number
  channel?: SocketIOClient.Socket
  password: string
  hostname: string
  port: number
  delay: number
  version: string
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
    private loadingController: LoadingController
  ) {}
  chainInfo = this.appService.getChainInfo()
  nodeList: NodeInfo[]
  nodeListSub
  statusObject = {
    unstarted: '未开始',
    download: '下载中',
    update: '更新中',
    success: '更新成功',
    fail: '更新失败',
  }
  async ionViewWillEnter() {
    this.nodeListSub = this.nodeService.nodeListObservable.subscribe(nodeList => {
      this.nodeList = nodeList
        .filter(item => item.status === NODE_LIST_TYPE.OPEN)
        .map(x => {
          return { ...x, updating: false, progress: 0, selected: false, upgradeStatus: 'unstarted', lastProgressCode: '' } as NodeInfo
        })

      this.nodeList.forEach(async x => {
        const ret = await this.checkStatus(x)
        x.channel = ret.channel
        if (ret.updating) {
          await this.update(x)
        }
      })
    })
  }
  ionViewWillLeave() {
    this.nodeList.forEach(x => {
      if (x.channel !== undefined) {
        x.channel.close()
      }
    })
    if (this.nodeListSub) this.nodeListSub.unsubscribe()
    this.nodeService.updateNodeList()
  }
  get allLength() {
    return this.nodeList.filter(item => !item.updating).length
  }
  get selectLength() {
    return this.nodeList.filter(item => item.selected === true && !item.updating).length
  }
  get selectAllState() {
    return this.selectLength === this.allLength
  }
  set selectAllState(flag) {
    this.nodeList.forEach(item => {
      if (!item.updating) {
        item.selected = flag
      }
    })
  }
  async update(node: NodeInfo) {
    if (node.updating) {
      return
    }
    node.updating = true
    const channel = node.channel
    console.log(`checking for update`)
    const upgradeInfo: any = await this.checkForUpdate(channel, node)
    if (upgradeInfo) {
      console.log(`requsting progress`)
      await this.reportProgress(channel, node, upgradeInfo)

      if (!upgradeInfo.downloaded) {
        console.log(`downloading update pack`)
        await this.downloadUpdatePack(channel, node, upgradeInfo.version)
      } else {
        console.log(`updating version`)
        await this.startUpdate(channel, node, upgradeInfo.version)
      }
    } else {
      // 更新错误
      node.updating = false
      node.upgradeStatus = 'fail'
    }
  }
  async reportProgress(channel: SocketIOClient.Socket, node: NodeInfo, updateInfo) {
    const handle = channel.on('upgrade/progress', async data => {
      node.progress = data.progress

      if (data.progress === 100 && data.type === 1) {
        // 下载完成
        console.log(`downloading complete, start upgrading`)
        await this.startUpdate(channel, node, updateInfo.version)
      }
      let isFinished = false
      if (data.type === 2) {
        if (data.progressCode === 'P05') {
          // 更新成功
          node.upgradeStatus = 'success'
          isFinished = true
        }
        if (data.updateFailResult !== undefined) {
          // 更新失败
          node.upgradeStatus = 'fail'
          isFinished = true
          node.updating = false
        }
        if (isFinished) {
          // 更新结束
          console.log(`upgrade complete. closing channel`)
          channel.off('upgrade/progress')
        }
      }
    })
  }
  // will return {channel, updating}
  async checkStatus(node): Promise<{ channel: SocketIOClient.Socket; updating: boolean }> {
    const channel = socket(`ws://${node.hostname}:19007/`, {
      reconnectionAttempts: 5,
    })
    return new Promise((resolve, reject) => {
      channel.emit('get/upgrade/process', {}, async data => {
        resolve({ channel, updating: data.data.ongoing })
      })
    })
  }
  async checkForUpdate(channel: SocketIOClient.Socket, node: NodeInfo) {
    const verifyKey = node.password
    return new Promise((resolve, reject) => {
      channel.emit('post/upgrade/info', { verifyType: '001', magic: this.chainInfo.magic, verifyKey }, async data => {
        if (data.success) {
          resolve(data.data)
        } else {
          resolve(null)
        }
      })
    })
  }
  async downloadUpdatePack(channel: SocketIOClient.Socket, node: NodeInfo, version) {
    node.upgradeStatus = 'download'
    return new Promise((resolve, reject) => {
      channel.emit('get/download', { version, magic: this.chainInfo.magic }, async data => {
        resolve(data)
      })
    })
  }
  async startUpdate(channel: SocketIOClient.Socket, node: NodeInfo, version) {
    node.upgradeStatus = 'update'
    const verifyKey = node.password
    return new Promise((resolve, reject) => {
      channel.emit('post/upgrade', { version, magic: this.chainInfo.magic, verifyType: '001', verifyKey }, async data => {
        console.log(data)
        resolve(data)
      })
    })
  }
  submit() {
    this.nodeList
      .filter(x => x.selected === true && !x.updating) // 选中并且没有在更新的
      .forEach(x => {
        this.update(x)
      })
  }
}
