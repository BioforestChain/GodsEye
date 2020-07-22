import { Component, OnInit } from '@angular/core'
import { Router, ActivatedRoute } from '@angular/router'
import { Location } from '@angular/common'
import { FormControl, Validators, FormGroupDirective, NgForm, RequiredValidator, Validator, AbstractControl, ValidationErrors, FormGroup } from '@angular/forms'

import './server-list.scss'

import { ServerService, Server } from '@app/server.service'
import { ipReg } from '@helpers/utils'
import { Snackbar } from '@components/snackbar/snackbar'
import { FanyiPipe } from '@pipes/fanyi/fanyi'
import { Api } from '@app/app.api'

type ServerStatus = 'on' | 'off'

interface ServerInfo extends Server {
  chainCount: number
  adminCount: number
  userCount: number
  status: ServerStatus
}
@Component({
  selector: 'server-list',
  templateUrl: 'server-list.html',
})
export class ServerList implements OnInit {
  constructor(private router: Router, private snackBar: Snackbar, private serverService: ServerService) {}
  servers: ServerInfo[] = []
  ngOnInit(): void {
    this.servers = this.servers.sort((a, b) => a.status.length - b.status.length)
  }

  async handleAddServer() {
    try {
      const success = await this.router.navigateByUrl('/add-server/add')
      if (!success) {
        throw new Error('navicate failed')
      }
    } catch (e) {
      const msg = `${FanyiPipe.transform('add')}${FanyiPipe.transform('failed')}`
      this.snackBar.show(msg, 'close')
    }
  }
}
