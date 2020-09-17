import { Component, ViewChild } from '@angular/core'
import { FormControl, FormGroup, FormGroupDirective, Validators } from '@angular/forms'
import { Api } from '@app/app.api'

import './login-account.scss'
import { cryptoSha256, emailReg, passwordReg } from '@helpers/utils'
import { Confirm } from '@helpers/confirm'
import { SnackBar } from '@helpers/snackbar'
import { LoadingController, NavController } from '@ionic/angular'
import { AppService } from '@app/app.service'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { env } from '@helpers/constants'

@Component({
  selector: 'login-account',
  templateUrl: 'login-account.html',
})
export class LoginAccount {
  @ViewChild(FormGroupDirective) formDirective

  constructor(
    private api: Api,
    private nav: NavController,
    private appService: AppService,
    private snackBar: SnackBar,
    private confirm: Confirm,
    private loadingController: LoadingController
  ) {}
  public isShowPassword = false
  public form = new FormGroup({
    email: new FormControl(env === 'development' ? 'zengpeilin@bnqkl.net' : '', [Validators.required, Validators.pattern(emailReg)]),
    password: new FormControl(env === 'development' ? 'Qq1234' : '', [Validators.required, Validators.pattern(passwordReg)]),
  })

  @asyncLoadingGenerator()
  async submit() {
    if (this.form.status === 'INVALID') return
    const { email } = this.form.value
    const password = await cryptoSha256(this.form.value.password)
    const res = await this.api.login({ email, password })

    if (res.code === 0) {
      if (res.data.status === 1) {
        // 第一次登录，需要修改密码
        const sub = this.confirm.open({
          type: 'float',
          title: 'l_firstLogin',
          content: 'l_modifyPasswordOnFirstLogin',
          btn1: 'l_gotoModify'
        }).afterClosed().subscribe(res => {
          sub.unsubscribe()
          if (res) this.nav.navigateForward(['login', 'reset', 'null'])
        })
      } else {
        this.appService.setUserInfo(Object.assign({}, { email }, res.data))
        this.nav.navigateRoot(['chain'])
      }
    } else {
      this.snackBar.error(`r_${res.code}`)
    }
    // this.nav.navigateForward(['../'])
  }
}
