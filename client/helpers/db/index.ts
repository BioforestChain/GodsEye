import { DBServers } from './db-servers'
import { DBNodes } from './db-nodes'
import { DBUsers } from './db-users'
import { Injectable } from '@angular/core'

@Injectable()
export class DB {
  public users = this._users
  public nodes = this._nodes
  public servers = this._servers
  constructor(private _servers: DBServers, private _nodes: DBNodes, private _users: DBUsers) {}
}
