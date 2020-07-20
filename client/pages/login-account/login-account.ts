import { Component } from '@angular/core'
import { Router } from '@angular/router'
import { Api } from '@app/app.api'

import './login-account.scss'
import { AppService } from '@app/app.service'

@Component({
  selector: 'login-account',
  templateUrl: 'login-account.html',
})
export class LoginAccount {
  constructor(private api: Api, private router: Router, private appService: AppService) {
  }
}
