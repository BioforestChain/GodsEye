import Dexie, { Table, Version } from 'dexie'
import { Injectable } from '@angular/core'
import { dbSchema } from './model'

const dbName = 'godeyes'

@Injectable()
export class DBBase {
  private version = 2
  private db
  private dbMap = new Map<string, Table>()
  constructor() {
    this.db = new Dexie(dbName)
    this.db.version(this.version).stores(dbSchema)
  }

  get(store: string, schema: string) {
    if (!this.dbMap.get(store)) {
      this.dbMap.set(store, this.db.table(store))
    }
    return this.dbMap.get(store)
  }
}
