import { Injectable } from '@angular/core'
import { DBBase } from './base'
import { UINodesModel } from '@helpers/db/model'

interface Node {
  _id: string
  uid: string
  serverName: string
  gensisBlockSignature: string
  password: string
}

@Injectable()
export class DBNodes {
  constructor(private dbBase: DBBase) {}

  private store = this.dbBase.get('nodes')

  async addNode(node) {
    const s = UINodesModel.fromObject(node)
    await this.store.put({
      _id: node._id,
      uid: node.uid,
      serverName: node.serverName,
      gensisBlockSignature: node.gensisBlockSignature,
      s: this.serialize(s),
    })
  }
  async addNodes(nodes) {
    let list = []
    console.log(nodes)
    nodes.forEach(item => {
      list.push({
        _id: item._id,
        uid: item.uid,
        serverName: item.serverName,
        gensisBlockSignature: item.gensisBlockSignature,
        s: this.serialize(item),
      })
    })
    await this.store.bulkPut(list)
  }

  async getNodes() {
    const nodes = await this.store.toArray()
    return nodes.map(item => this.deserialize(item.s) as Node)
  }

  async getNode({ serverName, gensisBlockSignature, uid }) {
    const node = await this.store.where({ serverName, gensisBlockSignature, uid }).first()
    if (node && node.s) return this.deserialize(node.s) as Node
    return null
  }
  async getNodeById({ _id }) {
    const node = await this.store.get({_id})
    if (node && node.s) return this.deserialize(node.s) as Node
    return null
  }
  async deleteNode({ serverName, gensisBlockSignature, uid }) {
    await this.store.where({ serverName, gensisBlockSignature, uid }).delete()
  }
  async deleteNodeById({ _id }) {
    await this.store.where({ _id }).delete()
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
