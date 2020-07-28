import { Injectable } from '@angular/core'
import Dexie from 'dexie'
import { Api } from './app.api'
import { env } from '@helpers/constants'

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
const LOCAL_STORAGE_KEY='selectedServer'

@Injectable()
export class ServerService {
  private _selectedServer: SelectedServer
  constructor(private api: Api) {}
  async getCurrentServer() {
    if (env === 'development') {
      const t = localStorage.getItem(LOCAL_STORAGE_KEY)
      if (t) {
        this._selectedServer = JSON.parse(t)
      }
    }
    return this._selectedServer
  }
  getServerHost(s: SelectedServer) {
    return `http://${this.formatServerIp(s)}`
  }
  formatServerIp(s: SelectedServer) {
    let host = `${s.ip}`
    if (s.port) {
      host += `:${s.port}`
    }
    return host
  }
  async selectServer(s: SelectedServer) {
    this.api.setServerIp(this.getServerHost(s))
    this._selectedServer = s
    if (env === 'development') {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(s))
    }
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
