import Dexie, { Table } from 'dexie'
import { Injectable } from '@angular/core'

const dbName = 'godeyes'

@Injectable()
export class DBBase {
  private db = new Dexie(dbName)
  private version = 2
  private dbMap = new Map<string, Table>()
  constructor() {
  }
  get(store: string, schema: string) {
    if (!this.dbMap.get(store)) {
      this.db.version(this.version).stores({ [store]: schema })
      this.dbMap.set(store, this.db.table(store))
    }
    return this.dbMap.get(store)
  }
}
