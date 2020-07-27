import { Component, OnInit } from '@angular/core'

import './nodes-account-manager.scss'
import { Api } from '@app/app.api'
import { Router } from '@angular/router'
import { SnackBar } from '@helpers/snackbar'

@Component({
  selector: 'nodes-account-manager',
  templateUrl: 'nodes-account-manager.html',
})
export class NodesAccountManager implements OnInit {
  constructor(private api: Api, private snackBar: SnackBar, private router: Router) {
  }
  ngOnInit() {

  }
}
