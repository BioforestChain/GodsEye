import { Injectable } from '@angular/core'
import { ReplaySubject } from 'rxjs'
import { AppService } from '@app/app.service'
import { Api } from '@app/app.api'
import { NODE_LIST_TYPE, NODE_LIST_TYPE_API } from '@helpers/constants'
import { DBNodes } from '@helpers/db'
import { AmountEulerPipe } from '@pipes/amount-euler/amount-euler'
import { FanyiPipe } from '@pipes/fanyi/fanyi'
import { saveFile } from '@helpers/content-downloader'
import { SnackBar } from '@helpers/snackbar'
import XLSX from 'xlsx'
import { getVersionNumber } from '@helpers/utils'



const s2ab = function (s) {
  let buf = new ArrayBuffer(s.length);
  let view = new Uint8Array(buf);
  for (let i = 0; i != s.length; ++i) view[i] = s.charCodeAt(i) & 0xff;
  return buf;
};

export interface NodeDetail {
  createAt: string
  addressList: { address: string; username: string }[]
  hostname: string
  name: string
  port: number
  updateAt: string
  delay?: number
  accumulativeReward?: number
  height?: number
  version?: string
  status: NODE_LIST_TYPE // 开机/关机/加载中
  identityStatus: NODE_LIST_TYPE // 有无身份
  bindIdentityStatus: NODE_LIST_TYPE // 有无绑定身份
}

@Injectable()
export class NodeService {
  private nodeListSubject: ReplaySubject<any> = new ReplaySubject(1)
  nodeListObservable = this.nodeListSubject.asObservable()
  nodeList: NodeDetail[] = []

  constructor(private appService: AppService, private api: Api, private dbNodes: DBNodes, private snackBar: SnackBar) {}
  serverInfo = this.appService.getServerInfo()
  chainInfo = this.appService.getChainInfo()
  userInfo = this.appService.getUserInfo()
  async updateNodeList() {
    this.serverInfo = this.appService.getServerInfo()
    this.chainInfo = this.appService.getChainInfo()
    this.userInfo = this.appService.getUserInfo()
    /**
     * 0：加载中； 1：开机； 2：关机； 3：有受托人 4：无受托人 5：有身份 6：无有身份
     * 1：开机 => 3：有受托人 4：无受托人 5：有身份 6：无有身份
     * */
    const { data } = await this.api.getNodeList({ gensisBlockSignature: this.chainInfo.gensisBlockSignature })
    const identity = (data[NODE_LIST_TYPE_API.HAVE_IDENTITY] || []).map((item) => {
      item.identityStatus = NODE_LIST_TYPE.IDENTITY
      return item
    })
    const noIdentity = (data[NODE_LIST_TYPE_API.HAVE_NOT_IDENTITY] || []).map((item) => {
      item.identityStatus = NODE_LIST_TYPE.NOT_IDENTITY
      return item
    })
    this.nodeList = [].concat(identity, noIdentity).map((item) => {
      item.status = NODE_LIST_TYPE.ALL
      return item
    })

    this.nodeListSubject.next(this.nodeList)
    this.pollingNodeDetail()
  }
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

  async getNodeDetailAjax(detail) {
    const node = await this.getDbNode(detail.hostname)
    if (!node) {
      Object.assign(detail, { status: NODE_LIST_TYPE.INVALID })
    } else {
      const a = Date.now()
      const res = await this.api.getSystemNodeInfo({
        gensisBlockSignature: this.chainInfo.gensisBlockSignature,
        hostname: detail.hostname,
        port: detail.port,
        data: { verifyType: '001', verifyKey: '' },
      })
      if (res.code === 0) {
        if (res.data.success) {
          const b = Date.now()
          let bindIdentityStatus,
            identityStatus,
            status = NODE_LIST_TYPE.OPEN
          if (res.data.data.nodeInfo.addressList && res.data.data.nodeInfo.addressList.length > 0) {
            res.data.data.nodeInfo.addressList = res.data.data.nodeInfo.addressList.reverse()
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
        } else if (res.code === 10149) { // 节点通信异常， websocket error
          Object.assign(detail, { status: NODE_LIST_TYPE.CLOSED })
        } else {
          Object.assign(detail, { status: NODE_LIST_TYPE.INVALID })
        }
      } else if (res.code === 1) {
        Object.assign(detail, { status: NODE_LIST_TYPE.CLOSED })
      }
    }
    this.nodeListSubject.next(this.nodeList)
    return detail
  }

  async getDbNode(host: string) {
    const node = await this.dbNodes.getNode({ serverName: this.serverInfo.name, gensisBlockSignature: this.chainInfo.gensisBlockSignature, email: this.userInfo.email, host })
    return node
  }
  async getDbNodes() {
    const nodes = await this.dbNodes.getNodes()
    return nodes
  }

  async addNode(node: { host: string; password: string }) {
    const entity = { serverName: this.serverInfo.name, gensisBlockSignature: this.chainInfo.gensisBlockSignature, email: this.userInfo.email, ...node }
    await this.dbNodes.addNode(entity)
  }
  async addNodes(nodes) {
    const entities = nodes.map((x) => {
      return { serverName: this.serverInfo.name, gensisBlockSignature: this.chainInfo.gensisBlockSignature, email: this.userInfo.email, ...x }
    })
    await this.dbNodes.addNodes(entities)
  }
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
    const data = await this.api.daExport({ id })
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
      origin: 'A2'
    })
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, blob, title)
    const wbout = XLSX.write(wb, {
      bookType: "xlsx",
      bookSST: false,
      type: "binary",
    });
    const buf = new Blob([s2ab(wbout)], {
      type: "application/octet-stream",
    })

    if (isCordovaApp) {
      await saveFile(new Blob([buf]), title)
      this.snackBar.success('已保存至Download目录')
    } else {
      // @ts-ignore
      if ( window.saveAs)  window.saveAs(new Blob([buf]), title)
      else this.snackBar.error('当前暂不支持导出')
    }
  }
  hasUpdate(node, versionList) {
    let currentOS = node.platform // 'win32','darwin', 'linux'
    if(!currentOS){
      currentOS = 'win32'
    }
    const currentVersionNumber = getVersionNumber(node.version)
    const latestVersionNumber = Math.max(...versionList.filter(x => x.os === currentOS).map(x => x.versionNumber))
    return latestVersionNumber > currentVersionNumber
  }
}
