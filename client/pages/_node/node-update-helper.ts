import socket from 'socket.io-client'
import { Injectable } from '@angular/core'
import { AppService } from '@app/app.service'
type UpgradeStatus = 'unstarted' | 'download' | 'update' | 'success' | 'fail' //更新状态
interface NodeInfo {
  upgradeStatus: UpgradeStatus
  selected: boolean
  progress: number
  channel?: SocketIOClient.Socket
  password: string
  hostname: string
  port: number
  delay: number
  version: string
}

@Injectable()
export class NodeUpdateHelper {
  gensisBlockSignature = this.appService.getChainInfo().gensisBlockSignature
  constructor(private appService: AppService) {}
  isUpdating(node: NodeInfo) {
    return ['download', 'update'].includes(node.upgradeStatus)
  }
  close(channel: SocketIOClient.Socket) {
    try {
      if (channel) {
        channel.io.reconnection(false)
        ;(channel.io as any)['engine'].transport.close()
        channel.close()
        channel.disconnect()
      }
    } catch (e) {
      console.error(e)
    }
  }
  async update(node: NodeInfo) {
    if (this.isUpdating(node)) {
      return
    }
    if (!node.channel) {
      node.upgradeStatus = 'fail'
      return
    }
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
      //node.updating = false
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
      reconnection: false,
    })
    return new Promise((resolve, reject) => {
      
      channel.on('connect',()=>{
        channel.emit('get/upgrade/process', {}, async data => {
          resolve({ channel, updating: data.data.ongoing })
        })
      })
      channel.on('connect_error',()=>{
        resolve({ channel: null, updating: false })
      })
      
    })
  }
  async checkForUpdate(channel: SocketIOClient.Socket, node: NodeInfo) {
    const verifyKey = node.password
    return new Promise((resolve, reject) => {
      channel.emit('post/upgrade/info', { verifyType: '001', gensisBlockSignature: this.gensisBlockSignature, verifyKey }, async data => {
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
      channel.emit('get/download', { version, gensisBlockSignature: this.gensisBlockSignature }, async data => {
        resolve(data)
      })
    })
  }
  async startUpdate(channel: SocketIOClient.Socket, node: NodeInfo, version) {
    node.upgradeStatus = 'update'
    const verifyKey = node.password
    return new Promise((resolve, reject) => {
      channel.emit('post/upgrade', { version, gensisBlockSignature: this.gensisBlockSignature, verifyType: '001', verifyKey }, async data => {
        console.log(data)
        if (data.success === false) {
          node.upgradeStatus = 'fail'
        }
        resolve(data)
      })
    })
  }
}
