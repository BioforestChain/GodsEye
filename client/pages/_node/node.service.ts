import { Injectable, OnInit } from '@angular/core'
import { ReplaySubject } from 'rxjs'
import { AppService } from '@app/app.service'
import { Api } from '@app/app.api'
import { NODE_LIST_TYPE } from '@helpers/constants'
import { ServerService } from '@app/server.service'
import db from '@helpers/db'
import { ViewWillEnter } from '@ionic/angular'

interface NodeDetail {
  [NODE_LIST_TYPE: string]: { createAt: string, delegates: string[], hostname: string, name: string, port: number, updateAt: string }[]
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

  constructor(
    private appService: AppService,
    private api: Api,
    private serverService: ServerService,
  ) {
    this.updateNodeList()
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
  }
  getNodeDetail(ip) {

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
