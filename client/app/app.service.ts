import { Injectable, OnDestroy, OnInit } from '@angular/core'
import { Api } from './app.api'


@Injectable()
export class AppService implements OnInit {
  constructor(private api: Api) {
    this.api.getUserInfo().then(res => {
      this.userInfo = res
    })
  }
  userInfo
}
