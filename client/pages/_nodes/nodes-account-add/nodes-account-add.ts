import { Component, OnInit } from '@angular/core'

import './nodes-account-add.scss'
import { Api } from '@app/app.api'
import { Router } from '@angular/router'
import { SnackBar } from '@helpers/snackbar'

@Component({
  selector: 'nodes-account-add',
  templateUrl: 'nodes-account-add.html',
})
export class NodesAccountAdd implements OnInit {
  constructor(private api: Api, private snackBar: SnackBar, private router: Router) {
  }
  ngOnInit() {

  }
}
