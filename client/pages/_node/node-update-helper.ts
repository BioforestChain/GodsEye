import socket from 'socket.io-client'
import { Injectable } from '@angular/core'
import { AppService } from '@app/app.service'
import { NodeDetail } from './node.service'

const CODES = {
  P00: '初始',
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

  /* 矿机返回的 */
  C00000: '未知错误 ',
  C00001: '请求参数错误 ',
  C00002: '请求参数类型错误 ',
  C00099: '内部错误 ',

  C10101: '版本不存在 ',
  C10102: '版本已存在 ',
  C10108: '版本号格式错误 ',
  C10110: '文件不存在 ',

  C10201: '获取远程版本失败 ',
  C10202: '无新版本 ',
  C10203: '下载安装文件失败 ',
  C10204: '安装文件损坏，请重新下载 ',
  C10205: '缺少安装文件 ',
  C10206: '解压文件失败 ',
  C10207: '已有正在进行的任务，请稍后再试 ',
  C10208: '节点服务启动异常 ',
  C10209: '节点服务停止异常 ',
  C10210: '未进行升级，无须恢复 ',
  C10211: '该节点正处于打块，打块结束后方可执行升级 ',
  C10212: '节点服务通信异常 ',
}

type UpgradeStatus = 'unstarted' | 'connect' | 'download' | 'update' | 'success' | 'fail' //更新状态
export interface NodeUpdateInfo extends NodeDetail{
  upgradeStatus: UpgradeStatus
  failedReason?: string
  progress: number
  channel?: SocketIOClient.Socket
}
interface UpdateOptions {
  success: (node: NodeUpdateInfo) => void
}

@Injectable()
export class NodeUpdateHelper {
  gensisBlockSignature = this.appService.getChainInfo().gensisBlockSignature
  constructor(private appService: AppService) {}
  isUpdating(node: NodeUpdateInfo) {
    return ['connect', 'download', 'update'].includes(node.upgradeStatus)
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
  async update(node: NodeUpdateInfo, options?: UpdateOptions) {
    if (this.isUpdating(node)) {
      log(node, `requsting progress (resume mode)`)
      await this.reportProgress(node.channel, node, null, options)
      return
    }
    if (!node.channel) {
      node.failedReason = '连接节点升级服务失败'
      node.upgradeStatus = 'fail'
      return
    }
    node.isUpdating = true
    const channel = node.channel
    log(node, `checking for update`)
    node.upgradeStatus = 'connect'
    const upgradeInfo: any = await this.checkForUpdate(channel, node)
    if (upgradeInfo) {
      log(node, `requsting progress`)
      await this.reportProgress(channel, node, upgradeInfo, options)

      if (!upgradeInfo.downloaded) {
        log(node, `downloading update pack`)
        await this.downloadUpdatePack(channel, node, upgradeInfo.version)
      } else {
        log(node, `updating version`)
        await this.startUpdate(channel, node, upgradeInfo.version)
      }
    } else {
      // 更新错误
      node.isUpdating = false
      node.upgradeStatus = 'fail'
    }
  }
  async reportProgress(channel: SocketIOClient.Socket, node: NodeUpdateInfo, updateInfo?, options?: UpdateOptions) {
    const handle = channel.on('upgrade/progress', async data => {
      node.progress = data.progress

      if (data.progress === 100 && data.type === 1) {
        // 下载完成
        log(node, `downloading complete, start upgrading`)
        await this.startUpdate(channel, node, updateInfo.version)
      }
      let isFinished = false
      if (data.type === 2) {
        if (data.progressCode === 'P05') {
          log(node, 'upgrade success (P05)')
          // 更新成功
          node.upgradeStatus = 'success'
          isFinished = true
          if (options && options.success) {
            options.success(node)
          }
        }
        if (data.updateFailResult !== undefined) {
          logError(node, data.progressCode, `update fail`)
          console.log(data)
          // 更新失败
          node.upgradeStatus = 'fail'
          node.failedReason = CODES[data.progressCode]
          isFinished = true
        }
        if (isFinished) {
          // 更新结束
          node.isUpdating = false
          log(node, `upgrade complete. closing channel`)
          channel.off('upgrade/progress')
        }
      }
    })
  }
  // will return {channel, updating}
  async checkStatus(node, updateServicePort: number): Promise<{ channel: SocketIOClient.Socket; updating: boolean }> {
    log(node, 'connecting')
    const channel = socket(`ws://${node.hostname}:${updateServicePort}/`, {
      reconnection: false,
    })
    return new Promise((resolve, reject) => {
      channel.on('connect', () => {
        channel.emit('get/upgrade/process', {}, async data => {
          resolve({ channel, updating: data.result.ongoing })
        })
      })
      channel.on('connect_error', () => {
        resolve({ channel: null, updating: false })
      })
    })
  }
  async checkForUpdate(channel: SocketIOClient.Socket, node: NodeUpdateInfo) {
    const verifyKey = node.password
    return new Promise((resolve, reject) => {
      channel.emit('post/upgrade/info', { verifyType: '001', gensisBlockSignature: this.gensisBlockSignature, verifyKey }, async data => {
        console.log(data)
        if (data.success) {
          resolve(data.result)
        } else {
          logError(node, `C${data.error.code}`, `check for update fail`)
          node.failedReason = CODES[`C${data.error.code}`]
          resolve(null)
        }
      })
    })
  }
  async downloadUpdatePack(channel: SocketIOClient.Socket, node: NodeUpdateInfo, version) {
    node.upgradeStatus = 'download'
    return new Promise((resolve, reject) => {
      log(node, `downloading update ---------`)
      channel.emit('get/download', { version, gensisBlockSignature: this.gensisBlockSignature }, async data => {
        resolve(data)
      })
    })
  }
  async startUpdate(channel: SocketIOClient.Socket, node: NodeUpdateInfo, version) {
    node.upgradeStatus = 'update'
    const verifyKey = node.password
    return new Promise((resolve, reject) => {
      log(node, `up update ---------`)
      channel.emit('post/upgrade', { version, gensisBlockSignature: this.gensisBlockSignature, verifyType: '001', verifyKey }, async data => {
        console.log(data)
        if (data.success === false) {
          logError(node, `C${data.error.code}`, `update fail`)
          node.failedReason = CODES[`C${data.error.code}`]
          node.upgradeStatus = 'fail'
        }
        resolve(data)
      })
    })
  }
}

function log(node, message) {
  console.log(`[ ${node.hostname}:${node.port} ] > ${message}`)
}
function logError(node, code, message) {
  log(node, `${message} > ${code} > ${CODES[code]}`)
}
