import Dexie from 'dexie'
export interface DbServer {
  name: string
  ip: string
  // port is optional
  port?: number
  createTime: number
  chainCount: number
  managerCount: number
  userCount: number
}
export interface DbVCodes {
  email: string
  serverName: string
  time: number
}

const db = new Dexie('godeyes')
db.version(2).stores({
  servers: '&name,ip,createTime',
  vcodes: 'email,serverName,time',
  chains: 'magic,serverName',
})
class Db {
  public servers = db.table<DbServer>('servers')
  public vcodes = db.table<DbVCodes>('vcodes')
  public chains = db.table<DbVCodes>('chains')
  // chains.where({serverName:2,magic:1})
  // chains.where({serverName:1,magic:1})
}
export default new Db()
