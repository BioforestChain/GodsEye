import { Injectable } from '@angular/core'
import { DBBase } from './base'
import { UIServerModule } from '@helpers/db/model'


interface Server {
  name: string
  ip: string
  createTime: number
  chainCount: number
  managerCount: number
  userCount: number
}
@Injectable()
export class DBServers {
  constructor(
    private dbBase: DBBase,
  ) {
  }

  private store = this.dbBase.get('servers', '&name,host,createTime')

  async addServer(server) {
    server.createTime = new Date().getTime()
    await this.store.put(this.serialize(server), server.name)
  }

  async getServers() {
    const s = await this.store.toArray()
    return this.deserialize(s)
    // serverTable().each((item, cursor) => {
    //   servers.push(item as Server)
    // })
  }

  private serialize(obj: UIServerModule) {
    return UIServerModule.encode(obj).finish()
  }

  private deserialize(buf: Uint8Array[]) {
    return buf.map((item) => UIServerModule.decode(item))
  }
}

