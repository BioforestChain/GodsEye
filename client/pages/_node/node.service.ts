import { Injectable, OnInit } from '@angular/core'
import { ReplaySubject } from 'rxjs'
import { AppService } from '@app/app.service'
import { Api } from '@app/app.api'
import { NODE_LIST_TYPE } from '@helpers/constants'
import { ServerService } from '@app/server.service'
import db from '@helpers/db'
import { ViewWillEnter } from '@ionic/angular'
import { cryptoSha256 } from '@helpers/utils'

export interface NodeDetail {
  createAt: string,
  delegates: string[],
  hostname: string,
  name: string,
  port: number,
  updateAt: string,
  delay?: number,
  accumulativeReward?: number,
  height?: number,
  version?: string
}

@Injectable()
export class NodeService {
  private nodeListSubject: ReplaySubject<any> = new ReplaySubject(1)
  nodeListObservable = this.nodeListSubject.asObservable()
  nodeList: { closed: NodeDetail[], opened: NodeDetail[], all: NodeDetail[], noDelegate: NodeDetail[], noIdentity: NodeDetail[] } = {
    opened: [],
    closed: [],
    all: [],
    noDelegate: [],
    noIdentity: [],
  }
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
    private serverService: ServerService,
  ) {
  }

  async updateNodeList() {
    const res = await this.api.getNodeList({ magic: this.appService.getChainInfo().magic })
    this.nodeList.closed = res.data[NODE_LIST_TYPE.CLOSED] || []
    this.nodeList.opened = [].concat(
      res.data[NODE_LIST_TYPE.RUN_AND_HAVE_DELEGATES] || [],
      res.data[NODE_LIST_TYPE.RUN_AND_HAVE_NOT_DELEGATES_HAVE_IDENTITY] || [],
      res.data[NODE_LIST_TYPE.RUN_AND_HAVE_NOT_DELEGATES_HAVE_NOT_IDENTITY] || [],
    )
    this.nodeList.noDelegate = res.data[NODE_LIST_TYPE.RUN_AND_HAVE_NOT_DELEGATES_HAVE_IDENTITY] || []
    this.nodeList.noIdentity = res.data[NODE_LIST_TYPE.RUN_AND_HAVE_NOT_DELEGATES_HAVE_NOT_IDENTITY] || []
    this.nodeList.all = [].concat(this.nodeList.closed, this.nodeList.opened)
    this.nodeListSubject.next(this.nodeList)
    this.pollingNodeDetail()
  }
  async pollingNodeDetail() {
    for (let i = 0, l = this.nodeList.opened.length; i < l; i++) {
      if (!this.nodeList.opened[i].delay) {

        await this.aa(i)
      }
    }
  }
  async getNodeDetail(ip) {
    for (let i = 0, l = this.nodeList.opened.length; i < l; i++) {
      if (!this.nodeList.opened[i].hostname === ip) {
        if (this.nodeList.opened[i].delay) {
          await this.aa(i)
          return this.nodeList.opened[i]
        }
      }
    }
  }
  async aa(i) {
    const a: any = new Date()
    try {
      const detail = this.nodeList.opened[i]
      const { password } = await this.getNode(detail.hostname)
      const res = await this.api.proxyNode({
        hostname: detail.hostname,
        data: {
          verifyType: '001',
          verifyKey: await cryptoSha256(password),
        },
        port: detail.port,
        apiPath: 'post/api/system/getSystemNodeInfo',
      })
      if (res.code === 0) {
        if (res.data.success) {
          Object.assign(this.nodeList.opened[i], res.data.result.nodeInfo)
        }
      }
    } finally {
      const b: any = new Date()
      Object.assign(this.nodeList.opened[i], { delay: (b - a) + 'ms' })
      this.nodeListSubject.next(this.nodeList)
    }
  }


  async getNode(ip: string) {
    const server = await this.serverService.getCurrentServer()
    const magic = this.appService.getChainInfo().magic
    const node = await db.nodes.where({ serverName: server.name, magic, ip }).first()
    return node
  }
  async getNodes() {
    const server = await this.serverService.getCurrentServer()
    const magic = this.appService.getChainInfo().magic
    const nodes = await db.nodes.where({ serverName: server.name, magic })
    return nodes
  }

  async addNode(node: { ip: string, password: string }) {
    const s = await this.serverService.getCurrentServer()
    const magic = this.appService.getChainInfo().magic
    const entity = { serverName: s.name, magic, ...node }
    await db.nodes.put(entity)
  }
}
