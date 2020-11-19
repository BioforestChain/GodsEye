import { Injectable } from '@angular/core'
import { DBBase } from './base'
import { UIUserModel } from '@helpers/db/model'

export interface User {
  uid: string
  email: string
  password: string
}

@Injectable()
export class DBUsers {
  constructor(private dbBase: DBBase) {}
  private store = this.dbBase.get('users')

  async addUser(user) {
    const s = UIUserModel.fromObject(user)
    await this.store.put({ uid: user.uid, email: user.email, s: this.serialize(s) })
  }
  // async deleteUser(uid: string) {
  //   await this.store.delete(uid)
  // }
  async getUser(uid) {
    const user = await this.store.get(uid)
    if (user && user.s) return this.deserialize(user.s) as User
    return null
  }
  private serialize(obj: UIUserModel) {
    return UIUserModel.encode(obj).finish()
  }

  private deserialize(user) {
    return UIUserModel.decode(user).toJSON()
  }
}
