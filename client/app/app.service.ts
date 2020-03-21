import { Injectable, OnDestroy, OnInit } from '@angular/core'
import { Api } from './app.api'


@Injectable()
export class AppService implements OnInit {
  constructor(private api: Api) {
    this.api.getUserInfo().then(res => {
      debugger
    })
  }
  userInfo
  async ngOnInit() {
    this.userInfo = await this.api.getUserInfo()
    debugger
  }
}
