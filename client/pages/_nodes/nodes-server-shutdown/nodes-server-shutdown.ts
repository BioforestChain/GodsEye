import { Component, OnInit } from '@angular/core'

import './nodes-server-shutdown.scss'
import { Api } from '@app/app.api'
import { Router } from '@angular/router'
import { SnackBar } from '@helpers/snackbar'

@Component({
  selector: 'nodes-server-shutdown',
  templateUrl: 'nodes-server-shutdown.html',
})
export class NodesServerShutdown implements OnInit {
  constructor(private api: Api, private snackBar: SnackBar, private router: Router) {
  }
  ngOnInit() {

  }
}
