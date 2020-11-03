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
    await this.store.put({ uid: user.uid, email: user.email, password: user.password, s: this.serialize(s) })
  }

  async deleteUser(uid: string) {
    await this.store.delete(uid)
  }

  async getUsers() {
    const users = await this.store.toArray()
    return users.map(item => this.deserialize(item.s)) as User[]
  }
  async exists(obj) {
    const user = await this.store.get(obj)
    return !!user
  }
  private serialize(obj: UIUserModel) {
    return UIUserModel.encode(obj).finish()
  }

  private deserialize(user) {
    return UIUserModel.decode(user).toJSON()
  }
}
