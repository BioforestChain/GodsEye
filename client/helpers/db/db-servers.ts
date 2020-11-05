import { Injectable } from '@angular/core'
import { DBBase } from './base'
import { UIServerModel } from '@helpers/db/model'

export interface Server {
  name: string
  host: string
  createTime: number
}

@Injectable()
export class DBServers {
  constructor(private dbBase: DBBase) {}
  private store = this.dbBase.get('servers')

  async addServer(server) {
    server.createTime = new Date().getTime()
    const s = UIServerModel.fromObject(server)
    await this.store.put({ name: server.name, host: server.host, s: this.serialize(s) })
  }

  async deleteServer(name: string){
    await this.store.delete(name)
  }

  async getServers() {
    if(!this.store){
      return []
    }
    const servers = await this.store.toArray()
    return servers.map(item => this.deserialize(item.s)) as Server[]
  }
  async exists(obj) {
    const server = await this.store.get(obj)
    return !!server;
  }
  private serialize(obj: UIServerModel) {
    return UIServerModel.encode(obj).finish()
  }

  private deserialize(server) {
    return UIServerModel.decode(server).toJSON()
  }
}
