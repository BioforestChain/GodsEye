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
})
class Db {
  public servers = db.table<DbServer>('servers')
  public vcodes = db.table<DbVCodes>('vcodes')
}
export default new Db()
