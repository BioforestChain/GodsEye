import { Injectable } from '@angular/core'
import { ReplaySubject } from 'rxjs'
import { AppService } from '@app/app.service'
import { Api, ApiNodeListItem, silentCallback } from '@app/app.api'
import { NODE_LIST_TYPE, NODE_LIST_TYPE_API } from '@helpers/constants'
import { DB } from '@helpers/db'
import { AmountEulerPipe } from '@pipes/amount-euler/amount-euler'
import { FanyiPipe } from '@pipes/fanyi/fanyi'
import { saveFile } from '@helpers/content-downloader'
import { SnackBar } from '@helpers/snackbar'
import { cryptoSha256, getVersionNumber } from '@helpers/utils'
import { Confirm } from '@helpers/confirm'
import XLSX from 'xlsx'
import { ESTORAGE, getSessionStorage } from '@helpers/storage'

const s2ab = function (s) {
  let buf = new ArrayBuffer(s.length)
  let view = new Uint8Array(buf)
  for (let i = 0; i != s.length; ++i) view[i] = s.charCodeAt(i) & 0xff
  return buf
}

export interface NodeDetail extends ApiNodeListItem {
  addressList?: { address: string; username: string }[]
  delay?: number
  osType?: string
  accumulativeReward?: number
  height?: number
  version?: string
  status: NODE_LIST_TYPE // 开机/关机/加载中
  identityStatus?: NODE_LIST_TYPE // 有无身份
  bindIdentityStatus?: NODE_LIST_TYPE // 有无绑定身份
  hasUpdate: boolean
  // 节点当前是否处于更新中
  // 更新中的节点也需要在更新页面展示，除了需要hasUpdate判断，还需要多加一个更新中的判断
  isUpdating?: boolean
  hasAuth: boolean
  // 是否有升级服务需要更新
  hasServiceUpdate: boolean
}

@Injectable()
export class NodeService {
  private nodeListSubject: ReplaySubject<NodeDetail[]> = new ReplaySubject(1)
  nodeListObservable = this.nodeListSubject.asObservable()
  nodeList: NodeDetail[] = []
  versionList = []

  constructor(private appService: AppService, private api: Api, private db: DB, private snackBar: SnackBar, private confirm: Confirm) {}
  serverInfo = this.appService.getServerInfo()
  chainInfo = this.appService.getChainInfo()
  userInfo = this.appService.getUserInfo()
  // 获取节点列表
  async updateNodeList() {
    this.serverInfo = this.appService.getServerInfo()
    this.chainInfo = this.appService.getChainInfo()
    this.userInfo = this.appService.getUserInfo()
    /**
     * 0：加载中； 1：开机； 2：关机； 3：有受托人 4：无受托人 5：有身份 6：无有身份
     * 1：开机 => 3：有受托人 4：无受托人 5：有身份 6：无有身份
     * */
    const { data } = await this.api.getNodeList({ gensisBlockSignature: this.chainInfo.gensisBlockSignature })
    await this.updateVersionList()
    await this.warpUserVersionPermission()
    const identity = (data[NODE_LIST_TYPE_API.HAVE_IDENTITY] || []).map((item) => {
      return { ...item, identityStatus: NODE_LIST_TYPE.IDENTITY } as NodeDetail
    })
    const noIdentity = (data[NODE_LIST_TYPE_API.HAVE_NOT_IDENTITY] || []).map((item) => {
      return { ...item, identityStatus: NODE_LIST_TYPE.NOT_IDENTITY } as NodeDetail
    })
    this.nodeList = [].concat(identity, noIdentity).map((item) => {
      item.status = NODE_LIST_TYPE.ALL
      return item
    })

    this.nodeListSubject.next(this.nodeList)
    this.pollingNodeDetail()
  }
  // 获取更新列表，isUpdateHasUpdate： 是否主动更新 nodeList 的 hasUpdate，用于版本增删改查之后
  async updateVersionList(isUpdateHasUpdate = false) {
    const res = await this.api.getVersionList({ offset: 0, limit: 999, gensisBlockSignature: this.chainInfo.gensisBlockSignature })
    if (res.code === 0 || res.code === undefined) {
      this.versionList = res.data.infos
      if (isUpdateHasUpdate) {
        this.nodeList.forEach((item) => {
          item.hasUpdate = this.hasUpdate(item, this.versionList)
        })
        this.nodeListSubject.next(this.nodeList)
      }
      return this.versionList
    } else {
      this.snackBar.error(`r_${res.code}`)
    }
  }

  async updateUpgradeServiceList() {
    const data = {}
    this.nodeList.forEach((x) => {
      if (x.password) {
        data[x.hostname] = x.password
      }
    })
    const res = await this.api.getUpdateSericeVersion({ data, gensisBlockSignature: this.chainInfo.gensisBlockSignature })
    if (res.code === 0) {
      this.nodeList.forEach((m) => {
        const n = res.data.successInfo.find((x) => m.hostname === x.hostname)
        if (n) {
          if (n.data.needUpgrade === undefined || n.data.needUpgrade === true) {
            m.hasServiceUpdate = true
          }
        }
      })
    }
  }
  // 轮询获取节点详情
  pollingNodeDetail(host?) {
    if (host) {
      this.getNodeDetailAjax(host)
    } else {
      for (let i = 0, l = this.nodeList.length; i < l; i++) {
        if (this.nodeList[i].status === NODE_LIST_TYPE.ALL) {
          this.getNodeDetailAjax(this.nodeList[i])
        }
      }
    }
  }
  // 获取节点详情，detail为列表数据，引用类型；fromServer：是否用服务器的密码请求，节点失效的时候用
  async getNodeDetailAjax(detail, fromServer = false) {
    let dbNode = null
    if (!fromServer) {
      // 能获取到节点信息，在判断是否有密码
      dbNode = await this.getDbNode(detail.hostname)
    }
    const a = Date.now()
    const res = await this.api.getSystemNodeInfo({
      gensisBlockSignature: this.chainInfo.gensisBlockSignature,
      hostname: detail.hostname,
      port: detail.port,
      data: dbNode ? { verifyType: '001', verifyKey: await cryptoSha256(dbNode.password) } : { verifyType: '001', verifyKey: '' }, // 有密码传密码，没密码用服务器的
    })
    if (res.code === 0) {
      if (res.data.success) {
        const b = Date.now()
        let bindIdentityStatus,
          identityStatus,
          status = NODE_LIST_TYPE.OPEN
        if (res.data.data.nodeInfo.addressList && res.data.data.nodeInfo.addressList.length > 0) {
          res.data.data.nodeInfo.addressList = res.data.data.nodeInfo.addressList.reverse() // 倒叙，让后加的节点在前面
          bindIdentityStatus = NODE_LIST_TYPE.BIND_IDENTITY
          identityStatus = NODE_LIST_TYPE.IDENTITY
        } else {
          bindIdentityStatus = NODE_LIST_TYPE.NOT_BIND_IDENTITY
          identityStatus = detail.identityStatus
        }
        Object.assign(detail, res.data.data.nodeInfo, {
          delay: b - a,
          status,
          bindIdentityStatus,
          identityStatus,
        })
        detail.hasUpdate = this.hasUpdate(detail, this.versionList)
        detail.hasAuth = !!dbNode // 有密码并且请求成功就是有权限
      } else if (res.data.data.code === '002-41001') {// 这里还有这个坑
        // 矿机验证密码错误
        if (dbNode) {
          // 如果用的本地密码
          // 矿机密码错误，直接本地密码删了，不做标记，用服务器的密码在请求一遍
          // await this.deleteDbNode(detail.hostname)
          this.getNodeDetailAjax(detail, true)
        } else {
          // 如果用的服务器密码，就标记为失效节点
          Object.assign(detail, { status: NODE_LIST_TYPE.INVALID })
        }
      } else {
        Object.assign(detail, { status: NODE_LIST_TYPE.INVALID })
      }
    } else if (res.code === 1) {
      Object.assign(detail, { status: NODE_LIST_TYPE.CLOSED })
    } else if (res.code === 10149) {
      // 节点通信异常， websocket error
      Object.assign(detail, { status: NODE_LIST_TYPE.CLOSED })
    } else if (res.code === 10137) {
      console.log(NODE_LIST_TYPE.NOT_MATCH)
      Object.assign(detail, { status: NODE_LIST_TYPE.NOT_MATCH })
    } else if (res.code === 1050) {
      // 这个也是矿机验证密码错误 = = 新版的
      if (dbNode) {
        // 如果用的本地密码
        // 矿机密码错误，直接本地密码删了，不做标记，用服务器的密码在请求一遍
        // await this.deleteDbNode(detail.hostname)
        this.getNodeDetailAjax(detail, true)
      } else {
        // 如果用的服务器密码，就标记为失效节点
        Object.assign(detail, { status: NODE_LIST_TYPE.INVALID })
      }
    } else {
      Object.assign(detail, { status: NODE_LIST_TYPE.CLOSED })
    }
    this.nodeListSubject.next(this.nodeList)
    return detail
  }
  // node indexDB
  private findIdByHost(host: string) {
    const target = this.nodeList.find((x) => x.hostname === host)
    return target && target._id
  }
  // 数据库查询、添加节点
  async getDbNode(host: string) {
    return await this.getDbNodeById(this.findIdByHost(host))
  }
  async getDbNodeById(_id: string) {
    if (!_id) {
      return undefined
    }
    const node = await this.db.nodes.getNodeById({ _id })
    return node
  }
  async getDbNodes() {
    const nodes = await this.db.nodes.getNodes()
    return nodes
  }
  async deleteDbNode(host: string) {
    await this.db.nodes.deleteNodeById(this.findIdByHost(host))
  }
  async addNode(node: { _id: string; password: string }) {
    await this.db.nodes.addNode(node)
  }
  async addNodes(nodes: { _id: string; password: string }[]) {
    await this.db.nodes.addNodes(nodes)
  }
  // 数据分析相关功能
  daTableDataTransfer(data) {
    data.forEach((item) => {
      if (item.type !== undefined) item.type = FanyiPipe.transform(`TRANSACTION_TYPE_${item.type}`)
      if (item.changeAssets !== undefined) {
        item.changeAssets = Object.keys(item.changeAssets)
          .map((key) => `${key}: ${AmountEulerPipe.transform(item.changeAssets[key])}`)
          .join(';\n')
      }
      if (item.recipientBalance !== undefined) item.recipientBalance = AmountEulerPipe.transform(item.recipientBalance)
      if (item.assets !== undefined) item.assets = AmountEulerPipe.transform(item.assets)
      if (item.senderBalance !== undefined) item.senderBalance = AmountEulerPipe.transform(item.senderBalance)
      if (item.forgeAward !== undefined) item.forgeAward = AmountEulerPipe.transform(item.forgeAward)
      if (item.voteAward !== undefined) item.voteAward = AmountEulerPipe.transform(item.voteAward)
      if (item.isDelegate !== undefined) item.isDelegate = item.isDelegate ? '是' : '否'
      if (item.accountStatus !== undefined) item.accountStatus = item.accountStatus === 0 ? '正常' : '冻结状态'
      if (item.addressType !== undefined)
        item.addressType = item.addressType === 1 ? '普通地址' : item.addressType === 2 ? '创世受托人' : item.addressType === 4 ? '创世账户' : '普通受托人'
    })
    return data
  }
  async exportExcel(id, dataSource, title) {
    const res = await this.api.daExport({ id })
    if (res.code !== 0) {
      this.snackBar.error(`r_${res.code}`)
      return
    }
    const data = res.data
    const isCordovaApp = window['cordova'] ? true : false
    // const blob = XLSX.utils.json_to_sheet(data, {
    //   // header: dataSource.map((item) => item.index),
    //   // skipHeader: true
    // })
    const header = dataSource.map((item) => item.index)
    const headerKey = dataSource.map((item) => item.aa)

    if (headerKey.includes('operate')) {
      header.pop()
      headerKey.pop()
      headerKey.push('signature')
      header.push('事件签名')
    }
    const blob = XLSX.utils.aoa_to_sheet([header])
    XLSX.utils.sheet_add_json(blob, this.daTableDataTransfer(data), {
      header: headerKey,
      skipHeader: true,
      origin: 'A2',
    })
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, blob, title)
    const wbout = XLSX.write(wb, {
      bookType: 'xlsx',
      bookSST: false,
      type: 'binary',
    })
    const buf = new Blob([s2ab(wbout)], {
      type: 'application/octet-stream',
    })

    if (isCordovaApp) {
      await saveFile(new Blob([buf]), title)
      this.confirm.open({
        type: 'regular',
        btn2: '确定',
        title: '文件下载',
        content: `${title}下载成功，已保存至根目录`,
      })
    } else {
      // @ts-ignore
      if (window.saveAs) window.saveAs(new Blob([buf]), title)
      else this.snackBar.error('当前暂不支持导出')
    }
  }
  // 节点更新相关
  hasUpdate(node, versionList) {
    let currentOS = node.osType // 'win32','darwin', 'linux'
    if (!currentOS) {
      currentOS = 'win32'
    }
    // 没有节点详情
    if (!node.version) return false
    const currentVersionNumber = getVersionNumber(node.version)
    const latestVersionNumber = Math.max(...versionList.filter((x) => x.os === currentOS).map((x) => x.versionNumber))
    const latestVersion = versionList.find((x) => x.versionNumber === latestVersionNumber)
    return latestVersionNumber > currentVersionNumber && node.height >= latestVersion.height
  }
  async setUpdatePortForNode(_id: string) {
    const node = this.nodeList.find((x) => x._id === _id)
    if (!node) {
      return
    }
    const updatePorts = this.appService.getPortConfig()
    try {
      const cfg = await this.api.getSystemConfigInfoDetail(
        {
          hostname: node.hostname,
          gensisBlockSignature: this.chainInfo.gensisBlockSignature,
          port: node.port,
          data: {
            verifyType: '001',
            verifyKey: node.password,
          },
        },
        { callback: silentCallback }
      )
      const port = cfg.data.data.chainPort.update_service_port
      updatePorts[node._id] = port
      console.log(`setting update port for ${node.hostname} = ${port}`)
    } catch (e) {
      console.warn(`can't fetch update service port for ${node.hostname}`, e)
    }
  }

  async warpUserVersionPermission() {
    const permissions:IInterfaceNames = getSessionStorage(ESTORAGE.interfaceNames);
    if (permissions.GET_UPGRADE_VERSION) {
      await this.updateUpgradeServiceList()
    }
  }
}
