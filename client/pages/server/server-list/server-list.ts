import { Component, OnInit, AfterViewChecked } from '@angular/core'
import { Router, ActivatedRoute } from '@angular/router'
import { Location } from '@angular/common'
import { FormControl, Validators, FormGroupDirective, NgForm, RequiredValidator, Validator, AbstractControl, ValidationErrors, FormGroup } from '@angular/forms'
import { LoadingController } from '@ionic/angular'

import './server-list.scss'

import { ServerService, Server } from '@app/server.service'
import { ipReg } from '@helpers/utils'
import { SnackBar } from '@helpers/snackbar'
import { FanyiPipe } from '@pipes/fanyi/fanyi'
import { Api } from '@app/app.api'
import { Confirm } from '@helpers/confirm'

type ServerStatus = 'on' | 'off'

interface ServerInfo extends Server {
  status: ServerStatus
}
@Component({
  selector: 'server-list',
  templateUrl: 'server-list.html',
})
export class ServerList implements OnInit {
  constructor(
    private router: Router,
    private snackBar: SnackBar,
    private loadingController: LoadingController,
    private serverService: ServerService,
    private confirm: Confirm
  ) {}
  servers: ServerInfo[] = []
  ngOnInit(): void {
    const loading = this.loadingController.create()
    loading.then(x => {
      x.present()
      this.serverService.getServers().then(x => {
        const infos = x.map(s => {
          return { ...s, status: 'on' } as ServerInfo
        })
        this.servers = infos.sort((a, b) => a.status.length - b.status.length)
      })
      x.dismiss()
    })
  }

  async handleAddServer() {
    try {
      const success = await this.router.navigateByUrl('/add-server/add')
      if (!success) {
        throw new Error('navicate failed')
      }
    } catch (e) {
      const msg = `${FanyiPipe.transform('add')}${FanyiPipe.transform('failed')}`
      this.snackBar.open(msg, 'close')
    }
  }
}
