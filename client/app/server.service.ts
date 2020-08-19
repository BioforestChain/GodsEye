import { Injectable } from '@angular/core'
import { DBServers, DbServer } from '@helpers/db'
import { Api } from './app.api'
import { env } from '@helpers/constants'

export type Server = DbServer
type ServerStatus = 'on' | 'off'
export interface SelectedServer extends Server {
  status: ServerStatus
}

const LOCAL_STORAGE_KEY = 'selectedServer'

@Injectable()
export class ServerService {
  private _selectedServer: SelectedServer
  constructor(private api: Api, private db: DBServers) {}
  async getCurrentServer() {
    if (env === 'development') {
      const t = localStorage.getItem(LOCAL_STORAGE_KEY)
      if (t) {
        this._selectedServer = JSON.parse(t)
        this.api.setServerIp(this.getServerHost(this._selectedServer))
      }
    }
    return this._selectedServer
  }
  getServerHost(s: SelectedServer) {
    return `//${s.host}`
  }

  async selectServer(s: SelectedServer) {
    this.api.setServerIp(this.getServerHost(s))
    this._selectedServer = s
    if (env === 'development') {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(s))
    }
  }
  async addServer(s: Server) {
    return this.db.addServer(s)
  }
  async getServers() {
    return this.db.getServers()
  }
  async nameExists(name: string) {
    return await this.db.inner.get(name)
  }
  async hostExists(host: string) {
    return await this.db.inner.get(host)
  }
}
