import { Injectable } from '@angular/core'
import Dexie from 'dexie'

export interface Server {
  name: string
  ip: string
  port: number
  createTime: number
  chainCount: number
  managerCount: number
  userCount: number
}

const db = new Dexie('godeyes')
db.version(1).stores({
  servers: `name,createTime`,
})

function serverTable() {
  return db.table('servers')
}
@Injectable()
export class ServerService {
  async addServer(s: Server) {
    return await serverTable().put(s, s.name)
  }
  async updateServer(s: Server) {
    return await serverTable().update(s.name, s)
  }
  async getServers() {
    const servers: Server[] = []
    await serverTable().each((item, cursor) => {
      servers.push(item as Server)
    })
    return servers
  }
  async nameExists(name: string) {
    return await this._existsBy(x => x.name === name)
  }
  async hostExists(ip: string, port: number) {
    return await this._existsBy(x => x.ip === ip && x.port === port)
  }
  private async _existsBy(predict: (x: Server) => boolean) {
    const c = await serverTable()
      .filter(predict)
      .count()
    return c > 0
  }
}
