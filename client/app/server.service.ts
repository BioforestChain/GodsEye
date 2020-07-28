import { Injectable } from '@angular/core'
import Dexie from 'dexie'
import { Api } from './app.api'

export interface Server {
  name: string
  ip: string
  // port is optional
  port?: number
  createTime: number
  chainCount: number
  managerCount: number
  userCount: number
}
type ServerStatus = 'on' | 'off'
export interface SelectedServer extends Server {
  status: ServerStatus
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
  private _selectedServer: SelectedServer
  constructor(private api:Api){}
  async getCurrentServer() {
    return this._selectedServer
  }
  async selectServer(s:SelectedServer) {
    this._selectedServer=s
  }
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
  async hostExists(ip: string, port?: number) {
    return await this._existsBy(x => {
      let r = x.ip === ip
      if ((x.port && !port) || (!x.port && port)) {
        r = false
      }

      if (x.port && port) {
        r = r && x.port === port
      }
      return r
    })
  }
  private async _existsBy(predict: (x: Server) => boolean) {
    const c = await serverTable()
      .filter(predict)
      .count()
    return c > 0
  }
}
