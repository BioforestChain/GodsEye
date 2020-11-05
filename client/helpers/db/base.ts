import Dexie, { Table, Version } from 'dexie'
import { Injectable } from '@angular/core'

const versions = [
  {
    dbName: 'godeyes',
    version: 2,
    schema: { servers: '&name,&host,s', nodes: 'host,serverName,gensisBlockSignature,email,[serverName+gensisBlockSignature+host+email],s' },
    upgrade: null,
  },
  {
    dbName: 'godeyes2',
    version: 3,
    schema: {
      servers: '&name,&host',
      nodes: '&_id,uid,host,[serverName+gensisBlockSignature+host+uid]',
      users: '&uid,email',
    },
    upgrade: async (old: Dexie, current: Dexie) => {
      if (await Dexie.exists(old.name)) {
        const _old = await old.open()
        const ver = _old.verno
        const servers = await _old.table('servers').toArray()
        await current.table('servers').bulkAdd(servers)
        _old.close()
        await old.delete()
        console.log(`removed old db version: ${ver}`)
      } else {
        console.log(`no db was removed`)
      }
    },
  },
]

const CURRENT_VERSION = 3
@Injectable()
export class DBBase {
  version = versions.find(x => x.version === CURRENT_VERSION)

  private db: Dexie = new Dexie(this.version.dbName)
  private dbMap = new Map<string, Table>()
  constructor() {
    // this.db.version(this.version.version).stores(this.version.schema)

    this.db.version(this.version.version).stores(this.version.schema)
    const currentDbVersion = localStorage.getItem('currentDbVersion')
    if (!currentDbVersion || currentDbVersion !== CURRENT_VERSION.toString()) {
      localStorage.setItem('currentDbVersion', CURRENT_VERSION.toString())
      const old = versions.find(x => x.version === CURRENT_VERSION - 1)
      if (this.version.upgrade !== null) {
        this.version.upgrade(new Dexie(old.dbName), this.db).then(x => {
          console.log(`db upgrade complete`)
        })
      }
    }
  }

  get(store: string) {
    if (!this.dbMap.get(store)) {
      this.dbMap.set(store, this.db.table(store))
    }
    return this.dbMap.get(store)
  }
}
