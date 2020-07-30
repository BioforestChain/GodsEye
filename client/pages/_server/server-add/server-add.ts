import { Component, OnInit } from '@angular/core'
import { Router, ActivatedRoute } from '@angular/router'
import { FormControl, AbstractControl, ValidationErrors, FormGroup, Validators } from '@angular/forms'
import { LoadingController, ViewWillEnter } from '@ionic/angular'

import './server-add.scss'
import { Api } from '@app/app.api'
import { ServerService, Server } from '@app/server.service'
import { ipReg, ipPortReg } from '@helpers/utils'
import { SnackBar } from '@helpers/snackbar'
import { FanyiPipe } from '@pipes/fanyi/fanyi'

type Mode = 'add' | 'bind' | 'edit' //页面使用模式

@Component({
  selector: 'server-add',
  templateUrl: 'server-add.html',
})
export class ServerAdd implements ViewWillEnter {
  constructor(
    private api: Api,
    private router: Router,
    private route: ActivatedRoute,
    private serverService: ServerService,
    private snackBar: SnackBar,
    private loadingController: LoadingController
  ) {}
  get remainingLengthHint() {
    const v = this.addServerForm.controls['serverIp'].value
    let c: number = v ? v.length : 0
    return `(${c}/40)`
  }
  usingMode: Mode = 'add'
  ionViewWillEnter() {
    this.route.queryParams.subscribe(params => {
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
    serverName: new FormControl('', [Validators.required, Validators.maxLength(12), Validators.minLength(4)]),
    serverIp: new FormControl('', [Validators.required, Validators.pattern(ipPortReg)]),
  })

  get canSubmit() {
    return this.addServerForm.status === 'VALID'
  }
  reset(field: string) {
    this.addServerForm.controls[field].reset('')
  }
  async validateAndGetServer() {
    try {
      const { serverName, serverIp } = this.addServerForm.value

      const parts: string[] = serverIp.split(':')
      if (parts.length > 2) {
        throw { control: 'serverIp', error: { pattern: true } }
      }
      let port = undefined
      if (parts.length > 1) {
        port = Number.parseInt(parts[1])
        if (Number.isNaN(port) || port <= 0 || port > 65535) {
          throw { control: 'serverIp', error: { port: true } }
        }
      }

      const s = { name: serverName, ip: parts[0], port, createTime: Date.now(), userCount: 0, managerCount: 0, chainCount: 0 } as Server
      if (await this.serverService.nameExists(s.name)) {
        throw { control: 'serverName', error: { exists: true } }
      } else if (await this.serverService.hostExists(s.ip, s.port)) {
        throw { control: 'serverIp', error: { exists: true } }
      }

      return s
    } catch (e) {
      this.addServerForm.controls[e.control].setErrors(e.error)
    }
  }
  handleClose() {
    this.router.navigate(['server'])
  }
  async handleSubmit() {
    const loading = this.loadingController.create()
    try {
      ;(await loading).present()
      const s = await this.validateAndGetServer()
      if (s) {
        await this.serverService.addServer(s)
        this.addServerForm.reset()
        this.router.navigate(['server'])
      }
    } catch (e) {
      ;(await loading).dismiss()
      let action = 'bind'
      if (this.usingMode === 'add') {
        action = 'add'
      }
      const msg = `${FanyiPipe.transform(action)}${FanyiPipe.transform('failed')}`
      this.snackBar.open(msg, 'close')
      console.log(e)
    } finally {
      ;(await loading).dismiss()
    }
  }
}
