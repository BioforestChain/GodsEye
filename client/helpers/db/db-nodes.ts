import { Injectable } from '@angular/core'
import { DBBase } from './base'
import { UIServerModule } from '@helpers/db/model'


interface Node {
  serverName:string
  magic:string
  ip:string
  password:string
}


@Injectable()
export class DBNodes {
  constructor(
    private dbBase: DBBase,
  ) {
  }

  private store = this.dbBase.get('nodes', 'ip,serverName,magic,[serverName+magic+ip]')

  private serialize(obj: UIServerModule) {
    return UIServerModule.encode(obj).finish()
  }

  private deserialize(buf: Uint8Array[]) {
    return buf.map((item) => UIServerModule.decode(item))
  }
}

