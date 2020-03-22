import { Injectable, OnDestroy, OnInit } from '@angular/core'
import { Api } from './app.api'


@Injectable()
export class AppService {
  constructor(private api: Api) {
  }
}
