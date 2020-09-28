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
  nodeList
  nodeListSub

  async ionViewWillEnter() {
    this.nodeListSub = this.nodeService.nodeListObservable.subscribe(nodeList => {
      this.nodeList = nodeList
        .filter(item => item.status === NODE_LIST_TYPE.OPEN)
        .map(x => {
          return { ...x, updating: false, progress: 0, selected: false, upgradeStatus: '',lastProgressCode:'' }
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
  }
  get selectLength() {
    return this.nodeList.filter(item => item.selected === true).length
  }
  get selectAllState() {
    return this.selectLength === this.nodeList.length
  }
  set selectAllState(flag) {
    this.nodeList.forEach(item => (item.selected = flag))
  }
  async update(node) {
    if (node.updating) {
      return
    }
    node.updating = true
    const channel = node.channel
    console.log(`checking for update`)
    const upgradeInfo: any = await this.checkForUpdate(channel, node)
    if (upgradeInfo) {
      console.log(upgradeInfo)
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
    }
  }
  async reportProgress(channel: SocketIOClient.Socket, node, updateInfo) {
    const handle = channel.on('upgrade/progress', async data => {
      console.log(data)
      node.progress = data.progress

      if(data.progress === 100 && data.type===1){
        // 下载完成
        console.log(`downloading complete, start upgrading`)
        await this.startUpdate(channel, node, updateInfo.version)
      }
      if(data.type===2 && node.lastProgressCode!==data.progressCode){
        // 更新状态变化
        if(data.progressCode===PROGRESS_CODES.P05){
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
        console.log(data)
        resolve({ channel, updating: data.data.ongoing })
      })
    })
  }
  async checkForUpdate(channel: SocketIOClient.Socket, node) {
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
  async downloadUpdatePack(channel: SocketIOClient.Socket, node, version) {
    node.upgradeStatus = 'download'
    return new Promise((resolve, reject) => {
      channel.emit('get/download', { version, magic: this.chainInfo.magic }, async data => {
        resolve(data)
      })
    })
  }
  async startUpdate(channel: SocketIOClient.Socket, node, version) {
    node.upgradeStatus = 'update'
    console.log(node.password)
    const verifyKey = node.password
    console.log(verifyKey)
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
