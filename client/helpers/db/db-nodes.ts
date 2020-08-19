import { Injectable } from '@angular/core'
import { DBBase } from './base'
import { UINodesModel } from '@helpers/db/model'

interface Node {
  serverName: string
  magic: string
  ip: string
  password: string
}

@Injectable()
export class DBNodes {
  constructor(
    private dbBase: DBBase,
  ) {
  }

  private store = this.dbBase.get('nodes', 'host,serverName,magic,[serverName+magic+host],s')

  async addNode(node) {
    node.createTime = new Date().getTime()
    const s = UINodesModel.fromObject(node)
    await this.store.put({ serverName: node.serverName, host: node.host, magic: node.magic, s: this.serialize(s) })
  }
  async addNodes(nodes) {
    nodes.forEach(item => {
      item.createTime = new Date().getTime()
      item.s = UINodesModel.fromObject(item)
    })
    await this.store.bulkPut(nodes)
  }

  async getNodes() {
    const nodes = await this.store.toArray()
    return nodes.map(item => this.deserialize(item.s))
  }

  async getNode({ serverName, magic, host }) {
    const node = await this.store.where({ serverName, magic, host }).first()
    return this.deserialize(node.s) as Node
  }
  async existKey(obj: { [s: string]: any }) {
    const key = Object.keys(obj)[0]
    return this.store.get(key)
  }

  private serialize(obj: UINodesModel) {
    return UINodesModel.encode(obj).finish()
  }

  private deserialize(node) {
    return UINodesModel.decode(node).toJSON()
  }
}

