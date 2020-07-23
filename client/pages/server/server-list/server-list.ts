import { Component, OnInit } from '@angular/core'
import { Router, ActivatedRoute } from '@angular/router'
import { Location } from '@angular/common'
import { FormControl, Validators, FormGroupDirective, NgForm, RequiredValidator, Validator, AbstractControl, ValidationErrors, FormGroup } from '@angular/forms'

import './server-list.scss'

import { ServerService, Server } from '@app/server.service'
import { ipReg } from '@helpers/utils'
import { SnackBar } from '@helpers/snackbar'
import { FanyiPipe } from '@pipes/fanyi/fanyi'
import { Api } from '@app/app.api'
import { Confirm } from '@helpers/confirm'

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
  constructor(private router: Router, private snackBar: SnackBar, private serverService: ServerService, private confirm: Confirm) {}
  servers: ServerInfo[] = []
  ngOnInit(): void {
    this.servers = this.servers.sort((a, b) => a.status.length - b.status.length)
  }

  async handleAddServer() {
    const d = this.confirm.open({
      title: 'hello',
      content: '非常长的字符的覅上课了地方哈水立方的哈桑发哦司法爱上的浪费哈斯杜甫hi阿US噢东方红 ',
      
      actions: [
       
        {
          text: '卧槽',
          action: () => {
            d.close()
          },
        },
      ],
    })
    return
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
