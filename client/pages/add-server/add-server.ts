import { Component, OnInit } from '@angular/core'
import { Router, ActivatedRoute } from '@angular/router'
import { Api } from '@app/app.api'

import './add-server.scss'
import { FormControl, Validators, FormGroupDirective, NgForm, RequiredValidator, Validator, AbstractControl, ValidationErrors, FormGroup } from '@angular/forms'
import { ServerService } from '@app/server.service'
import { ipReg } from '@helpers/utils'
import { Snackbar } from '@components/snackbar/snackbar'
import { FanyiPipe } from '@pipes/fanyi/fanyi'
import { Location } from '@angular/common'

type Mode = 'add' | 'bind' | 'edit' //页面使用模式

@Component({
  selector: 'add-server',
  templateUrl: 'add-server.html',
})
export class AddServer implements OnInit {
  constructor(
    private api: Api,
    private router: Router,
    private route: ActivatedRoute,
    private serverService: ServerService,
    private snackBar: Snackbar,
    private location: Location
  ) {}
  usingMode: Mode = 'bind'
  ngOnInit() {
    this.route.params.subscribe(params => {
      // 获取页面使用模式
      if (params.mode) {
        this.usingMode = params.mode
      }
    })
  }
  validateName = async (control: AbstractControl): Promise<ValidationErrors | null> => {
    return new Promise((resolve, reject) => {
      const v = control.value
      if (!v) {
        resolve({ required: true })
      }
      if (v.length < 4 || v.length > 12) {
        resolve({ length: true })
      }

      this.serverService.getServers().then(list => {
        if (list.some(x => x.name === v)) {
          resolve({ exists: true })
        } else {
          resolve(null)
        }
      })
    })
  }
  validateIp = async (control: AbstractControl): Promise<ValidationErrors | null> => {
    return new Promise((resolve, reject) => {
      const v = control.value
      if (!v) {
        resolve({ required: true })
      }
      const parts: string[] = v.split(':')
      if (parts.length < 2) {
        resolve({ invalid: true }) //missing port
      }
      const port = Number.parseInt(parts[1])

      if (Number.isNaN(port) || port <= 0 || port > 65535) {
        resolve({ invalid: true })
      }

      if (!ipReg.test(parts[0])) {
        resolve({ invalid: true })
      }
      this.serverService.getServers().then(list => {
        const predicate = x => x.ip === parts[0] && x.port === port
        if (list.some(predicate)) {
          resolve({ exists: true })
        } else {
          resolve(null)
        }
      })
    })
  }
  addServerForm = new FormGroup({
    serverName: new FormControl('', null, this.validateName),
    serverIp: new FormControl('', null, this.validateIp),
  })

  get canSubmit() {
    return this.addServerForm.status === 'VALID'
  }
  reset(field: string) {
    this.addServerForm.controls[field].reset('')
  }
  async handleSubmit() {
    try {
      const { serverName, serverIp } = this.addServerForm.value

      const parts: string[] = serverIp.split(':')
      await this.serverService.addServer({ name: serverName, ip: parts[0], port: Number.parseInt(parts[1]) })
      this.addServerForm.reset()
      if (this.usingMode === 'add') {
        this.location.back()
      } else if (this.usingMode === 'bind') {
        this.router.navigateByUrl('/servers')
      }
    } catch (e) {
      let action = 'bind'
      if (this.usingMode === 'add') {
        action = 'add'
      }
      const msg = `${FanyiPipe.transform(action)}${FanyiPipe.transform('failed')}`
      this.snackBar.show(msg, 'close')
      console.log(e)
    }
  }
}
