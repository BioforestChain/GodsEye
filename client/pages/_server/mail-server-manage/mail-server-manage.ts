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
  userIsOM = this.appService.userIsOM
  serverInfo: ServerInfo = this.appService.getServerInfo()
  loading = false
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
  async ionViewWillEnter() {
    this.loading = true
    Object.keys(this.form.controls).forEach(key => {
      this.form.get(key).setErrors(null)
    })

    const res = await this.api.getMailServer()
    this.loading = false
    if (res.code === 0) {
      this.form.setValue(res.data)
    } else {
      this.snackBar.error(`r_${res.code}`)
      this.nav.back()
    }
  }
  async submit() {
    if (!this.canSubmit) {
      return
    }
    this.loading = true
    const value = this.form.value
    const res = await this.api.setMailServer(value)
    this.loading = false
    if (res.code === 0) {
      this.snackBar.success('设置成功')
      this.nav.back()
    } else {
      this.snackBar.error(`r_${res.code}`)
    }
  }
}
