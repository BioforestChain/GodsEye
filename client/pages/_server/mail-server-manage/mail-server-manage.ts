import { Component, ViewChild } from '@angular/core'

import './mail-server-manage.scss'
import { Api } from '@app/app.api'
import { SnackBar } from '@helpers/snackbar'
import { AppService, ServerInfo } from '@app/app.service'
import { FormGroup, FormControl, FormGroupDirective, Validators } from '@angular/forms'
import { domainReg } from '@helpers/utils'
import { ViewWillEnter, LoadingController, NavController } from '@ionic/angular'
import { asyncLoadingGenerator } from '@helpers/decorators'

@Component({
  selector: 'mail-server-manage',
  templateUrl: 'mail-server-manage.html',
})
export class MailServerManage implements ViewWillEnter {
  @ViewChild(FormGroupDirective) formDirective
  constructor(
    private api: Api,
    private snackBar: SnackBar,
    private nav: NavController,
    private appService: AppService,
    private loadingController: LoadingController
  ) {}
  userIsSuperAdmin = this.appService.userIsSuperAdmin
  userIsChainAdmin = this.appService.userIsChainAdmin
  serverInfo: ServerInfo = this.appService.getServerInfo()
  get canSubmit() {
    return this.form.status === 'VALID'
  }
  isShowPassword = false
  form = new FormGroup({
    hostname: new FormControl('', [Validators.required, Validators.pattern(domainReg)]),
    port: new FormControl('', [Validators.required, Validators.min(1), Validators.max(65535)]),
    username: new FormControl('', [Validators.required]),
    password: new FormControl('', [Validators.required]),
    secure: new FormControl(false),
  })
  @asyncLoadingGenerator()
  async ionViewWillEnter() {
    Object.keys(this.form.controls).forEach(key => {
      this.form.get(key).setErrors(null)
    })

    const res = await this.api.getMailServer()
    if (res.code === 0) {
      this.form.setValue(res.data)
    } else {
      this.snackBar.error(`r_${res.code}`)
      this.nav.back()
    }
    // if (env === 'development') {
    //   this.form.setValue({
    //     hostname: '192.168.250.110',
    //     port: 110,
    //     username: 'bngj@bnqkl.net',
    //     password: 'pAsSwOrD',
    //     secure: true,
    //   })
    // }
    // setTimeout(() => {
    //   // this.form.reset()
    //   debugger
    //   this.formDirective.resetForm()
    // }, 1000)
  }
  @asyncLoadingGenerator()
  async submit() {
    if (!this.canSubmit) {
      return
    }
    const value = this.form.value
    const res = await this.api.setMailServer(value)
    if (res.code === 0) {
      this.snackBar.success('设置成功')
      this.nav.back()
    } else {
      this.snackBar.error(`r_${res.code}`)
    }
  }
}
