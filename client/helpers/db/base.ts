import Dexie, { Table, Version } from 'dexie'
import { Injectable } from '@angular/core'

const dbName = 'godeyes'

const versions = [
  { version: 2, schema: { servers: '&name,&host,s', nodes: 'host,serverName,gensisBlockSignature,email,[serverName+gensisBlockSignature+host+email],s' } },
  {
    version: 3,
    schema: {
      servers: '&name,&host,s',
      nodes: 'host,serverName,gensisBlockSignature,email,[serverName+gensisBlockSignature+host+email],s',
      users: '&uid,email,password',
    },
  },
]

@Injectable()
export class DBBase {
  private db
  private dbMap = new Map<string, Table>()
  constructor() {
    this.db = new Dexie(dbName)
    this.db.version(2).stores(versions.find(x => x.version === 2).schema)
    this.db
      .version(3)
      .stores(versions.find(x => x.version === 3).schema)
      .upgrade(trans => {})
  }

  get(store: string) {
    if (!this.dbMap.get(store)) {
      this.dbMap.set(store, this.db.table(store))
    }
    return this.dbMap.get(store)
  }
}
