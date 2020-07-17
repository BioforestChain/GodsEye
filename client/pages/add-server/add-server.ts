import { Component } from '@angular/core'
import { Router } from '@angular/router'
import { Api } from '@app/app.api'

import './add-server.scss'

@Component({
  selector: 'add-server',
  templateUrl: 'add-server.html',
})
export class AddServer {
  constructor(
    private api: Api,
    private router: Router
  ) {
  }

}
