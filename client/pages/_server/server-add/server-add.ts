import { Component, OnInit } from '@angular/core'
import { Router, ActivatedRoute } from '@angular/router'
import { FormControl, AbstractControl, ValidationErrors, FormGroup, Validators } from '@angular/forms'
import { LoadingController, ViewWillEnter, NavController } from '@ionic/angular'

import './server-add.scss'
import { Api } from '@app/app.api'
import { ipReg, ipPortReg } from '@helpers/utils'
import { SnackBar } from '@helpers/snackbar'
import { FanyiPipe } from '@pipes/fanyi/fanyi'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { DBServers } from '@helpers/db'

type Mode = 'add' | 'bind' | 'edit' //页面使用模式

@Component({
  selector: 'server-add',
  templateUrl: 'server-add.html',
})
export class ServerAdd implements ViewWillEnter {
  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private dbServers: DBServers,
    private snackBar: SnackBar,
    private nav: NavController,
    private loadingController: LoadingController
  ) {}
  get remainingLengthHint() {
    const v = this.addServerForm.controls['serverHost'].value
    let c: number = v ? v.length : 0
    return `(${c}/40)`
  }
  usingMode: Mode = 'add'
  ionViewWillEnter() {
    // 获取页面使用模式
    const m: any = this.route.snapshot.paramMap.get('mode')
    this.usingMode = m
  }
  // validateName = async (control: AbstractControl): Promise<ValidationErrors | null> => {
  //   return new Promise((resolve, reject) => {
  //     const v = control.value
  //     if (!v) {
  //       resolve({ required: true })
  //     }
  //     if (v.length < 4 || v.length > 12) {
  //       resolve({ length: true })
  //     }
  //
  //     this.dbServers.getServers().then(list => {
  //       if (list.some(x => x.name === v)) {
  //         resolve({ exists: true })
  //       } else {
  //         resolve(null)
  //       }
  //     })
  //   })
  // }
  // validateIp = async (control: AbstractControl): Promise<ValidationErrors | null> => {
  //   return new Promise((resolve, reject) => {
  //     const v = control.value
  //     if (!v) {
  //       resolve({ required: true })
  //     }
  //     const parts: string[] = v.split(':')
  //     if (parts.length < 2) {
  //       resolve({ invalid: true }) //missing port
  //     }
  //     const port = Number.parseInt(parts[1])
  //
  //     if (Number.isNaN(port) || port <= 0 || port > 65535) {
  //       resolve({ invalid: true })
  //     }
  //
  //     if (!ipReg.test(parts[0])) {
  //       resolve({ invalid: true })
  //     }
  //     this.dbServers.getServers().then(list => {
  //       const predicate = x => x.ip === parts[0] && x.port === port
  //       if (list.some(predicate)) {
  //         resolve({ exists: true })
  //       } else {
  //         resolve(null)
  //       }
  //     })
  //   })
  // }
  addServerForm = new FormGroup({
    serverName: new FormControl('', [Validators.required, Validators.maxLength(12), Validators.minLength(4)]),
    serverHost: new FormControl('', [Validators.required]),
  })

  get canSubmit() {
    return this.addServerForm.status === 'VALID'
  }
  reset(field: string) {
    this.addServerForm.controls[field].reset('')
  }
  async validateAndGetServer() {
    try {
      let { serverName, serverHost } = this.addServerForm.value

      // const parts: string[] = serverHost.split(':')
      // if (parts.length > 2) {
      //   throw { control: 'serverHost', error: { pattern: true } }
      // }
      // let port = undefined
      // if (parts.length > 1) {
      //   port = Number.parseInt(parts[1])
      //   if (Number.isNaN(port) || port <= 0 || port > 65535) {
      //     throw { control: 'serverHost', error: { port: true } }
      //   }
      // }
      if (serverHost[serverHost.length - 1] === '/') {
        serverHost = serverHost.substring(0, serverHost.length - 1)
      }
      const s = { name: serverName, host: serverHost }
      if (await this.dbServers.exists({ name: serverName })) {
        throw { control: 'serverName', error: { exists: true } }
      } else if (await this.dbServers.exists({ host: serverHost })) {
        throw { control: 'serverHost', error: { exists: true } }
      }
      return s
    } catch (e) {
      this.addServerForm.controls[e.control].setErrors(e.error)
    }
  }
  handleClose() {
    this.nav.navigateBack(['server'])
  }
  @asyncLoadingGenerator()
  async handleSubmit() {
    try {
      const s = await this.validateAndGetServer()
      if (s) {
        await this.dbServers.addServer(s)
        this.addServerForm.reset()
        this.nav.navigateRoot(['server'])
      }
    } catch (e) {
      let action = 'bind'
      if (this.usingMode === 'add') {
        action = 'add'
      }
      const msg = `${FanyiPipe.transform(action)}${FanyiPipe.transform('failed')}`
      this.snackBar.open(msg, 'close')
      console.log(e)
    } finally {
    }
  }
}
