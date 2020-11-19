import { Injectable } from '@angular/core'
import { DBBase } from './base'
import { UINodesModel } from '@helpers/db/model'

interface Node {
  _id: string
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
      s: this.serialize(s),
    })
  }
  async addNodes(nodes) {
    let list = []
    nodes.forEach(item => {
      list.push({
        _id: item._id,
        s: this.serialize(item),
      })
    })
    await this.store.bulkPut(list)
  }

  async getNodes() {
    const nodes = await this.store.toArray()
    return nodes.map(item => this.deserialize(item.s) as Node)
  }

  async getNodeById(_id) {
    const node = await this.store.get(_id)
    if (node && node.s) return this.deserialize(node.s) as Node
    return null
  }

  async deleteNodeById(_id) {
    await this.store.delete(_id)
  }

  private serialize(obj: UINodesModel) {
    return UINodesModel.encode(obj).finish()
  }

  private deserialize(node) {
    return UINodesModel.decode(node).toJSON()
  }
}
