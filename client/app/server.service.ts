import { Injectable } from '@angular/core'

export interface Server {
  name: string
  ip: string
  port: number
}
export interface IServerService {
  getServers(): Promise<Server[]>
  addServer(s: Server): Promise<void>
}
@Injectable()
export class ServerService implements IServerService {
  private db!: IDBDatabase
  private req!: IDBOpenDBRequest
  constructor() {
    this.req = window.indexedDB.open('godeyes', 1)
    this.req.onupgradeneeded = (e: any) => {
      this.db = e.target.result
      if (!this.db.objectStoreNames.contains('servers')) {
        this.db.createObjectStore('servers', { autoIncrement: true, keyPath: 'server' })
      }
    }
    this.req.onsuccess = (e: any) => {
      this.db = e.target.result as IDBDatabase
    }
  }
  addServer(s: Server): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('db instance is null'))
      }
      const put = this.db
        .transaction('servers', 'readwrite')
        .objectStore('servers')
        .put(s)
      put.onerror = e => reject(new Error("can't add server"))
      put.onsuccess = e => {
        resolve()
      }
    })
  }
  async getServers(): Promise<Server[]> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        resolve([])
      }
      const getAll = this.db
        .transaction('servers', 'readonly')
        .objectStore('servers')
        .getAll()
      getAll.onerror = e => {
        reject(new Error("can't retrieve servers"))
      }
      getAll.onsuccess = (e: any) => {
        const servers = e.target.result as Server[]
        resolve(servers)
      }
    })
  }
}
