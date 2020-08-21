import { Injectable } from '@angular/core'
import { ReplaySubject } from 'rxjs'
import { AppService } from '@app/app.service'
import { Api } from '@app/app.api'
import { NODE_LIST_TYPE, NODE_LIST_TYPE_API } from '@helpers/constants'
import { cryptoSha256 } from '@helpers/utils'
import { DBNodes } from '@helpers/db'

export interface NodeDetail {
  createAt: string,
  addressList: string[],
  hostname: string,
  name: string,
  port: number,
  updateAt: string,
  delay?: number,
  accumulativeReward?: number,
  height?: number,
  version?: string,
  status: NODE_LIST_TYPE, // 开机/关机/加载中
  identityStatus: NODE_LIST_TYPE // 有无身份
  bindIdentityStatus: NODE_LIST_TYPE // 有无绑定身份
}

@Injectable()
export class NodeService {
  private nodeListSubject: ReplaySubject<any> = new ReplaySubject(1)
  nodeListObservable = this.nodeListSubject.asObservable()
  nodeList: NodeDetail[] = []
  nodeDetailList: {
    host: {
      accumulativeReward: number,
      height: number,
      version: string
    }
  }[]

  constructor(
    private appService: AppService,
    private api: Api,
    private dbNodes: DBNodes,
  ) {
  }
  serverInfo = this.appService.getServerInfo()

  async updateNodeList() {
    /**
     * 0：加载中； 1：开机； 2：关机； 3：有受托人 4：无受托人 5：有身份 6：无有身份
     * 1：开机 => 3：有受托人 4：无受托人 5：有身份 6：无有身份
     * */
    const { data } = await this.api.getNodeList({ magic: this.appService.getChainInfo().magic })
    const identity = (data[NODE_LIST_TYPE_API.HAVE_IDENTITY] || []).map(item => {
      item.identityStatus = NODE_LIST_TYPE.IDENTITY
      return item
    })
    const noIdentity = (data[NODE_LIST_TYPE_API.HAVE_NOT_IDENTITY] || []).map(item => {
      item.identityStatus = NODE_LIST_TYPE.NOT_IDENTITY
      return item
    })
    this.nodeList =  [].concat(identity, noIdentity).map(item => {
      item.status = NODE_LIST_TYPE.ALL
      return item
    })

    this.nodeListSubject.next(this.nodeList)
    this.pollingNodeDetail()
  }
  pollingNodeDetail() {
    for (let i = 0, l = this.nodeList.length; i < l; i++) {
      if (this.nodeList[i].status === NODE_LIST_TYPE.ALL) {
        this.getNodeDetailAjax(i)
      }
    }
  }
  async getNodeDetail(host) {
    return this.nodeList.find(item => item.hostname === host)
  }

  async getNodeDetailAjax(i) {
    const a = Date.now()
    const detail = this.nodeList[i]
    const { password } = await this.getNode(detail.hostname)
    const verifyKey = await cryptoSha256(password)
    const res = await this.api.getSystemNodeInfo({
      hostname: detail.hostname,
      port: detail.port,
      data: { verifyType: '001', verifyKey },
    })
    if (res.code === 0) {
      if (res.data.success) {
        const b = Date.now()
        let bindIdentityStatus, identityStatus, status = NODE_LIST_TYPE.OPEN
        if (res.data.result.nodeInfo.addressList.length > 0) {
          bindIdentityStatus = NODE_LIST_TYPE.BIND_IDENTITY
          identityStatus = NODE_LIST_TYPE.IDENTITY
        } else {
          bindIdentityStatus = NODE_LIST_TYPE.NOT_BIND_IDENTITY
          identityStatus = NODE_LIST_TYPE.NOT_IDENTITY
        }
        Object.assign(this.nodeList[i], res.data.result.nodeInfo, {
          delay: (b - a) + 'ms',
          status,
          bindIdentityStatus,
          identityStatus
        })
        this.nodeListSubject.next(this.nodeList)
      } else {
        Object.assign(this.nodeList[i], { status: NODE_LIST_TYPE.INVALID })
      }
    }
  }

  async getNode(host: string) {
    const magic = this.appService.getChainInfo().magic
    const node = await this.dbNodes.getNode({ serverName: this.serverInfo.name, magic, host })
    return node
  }
  async getNodes() {
    const nodes = await this.dbNodes.getNodes()
    return nodes
  }

  async addNode(node: { host: string, password: string }) {
    const magic = this.appService.getChainInfo().magic
    const entity = { serverName: this.serverInfo.name, magic, ...node }
    await this.dbNodes.addNode(entity)
  }
  async addNodes(node) {
    const magic = this.appService.getChainInfo().magic
    node.forEach(item => {
      item.magic = magic
    })
    const entity = { serverName: this.serverInfo.name, magic, ...node }
    await this.dbNodes.addNode(entity)
  }
}
