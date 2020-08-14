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
export interface DbVCode {
  email: string
  serverName: string
  time: number
}

export interface DbNode{
  serverName:string
  magic:string
  ip:string
  password:string
}

const db = new Dexie('godeyes')
db.version(2).stores({
  servers: '&name,ip,createTime',
  vcodes: 'email,serverName,time',
  chains: 'magic,serverName',
  nodes:  'ip,serverName,magic,[serverName+magic+ip]'
})
class Db {
  public servers = db.table<DbServer>('servers')
  public vcodes = db.table<DbVCode>('vcodes')
  public chains = db.table<DbVCode>('chains')
  public nodes = db.table<DbNode>('nodes')
  // chains.where({serverName:2,magic:1})
  // chains.where({serverName:1,magic:1})
}
export default new Db()
