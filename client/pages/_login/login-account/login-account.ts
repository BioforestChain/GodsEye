import { Component, ViewChild } from '@angular/core'
import { FormControl, FormGroup, FormGroupDirective, Validators } from '@angular/forms'
import { Router } from '@angular/router'
import { Api } from '@app/app.api'

import './login-account.scss'
import { cryptoSha256, emailReg, passwordReg } from '@helpers/utils'
import { Confirm } from '@helpers/confirm'
import { SnackBar } from '@helpers/snackbar'
import { LoadingController } from '@ionic/angular'
import { AppService } from '@app/app.service'

@Component({
  selector: 'login-account',
  templateUrl: 'login-account.html',
})
export class LoginAccount {
  @ViewChild(FormGroupDirective) formDirective

  constructor(
    private api: Api,
    private router: Router,
    private appService: AppService,
    private snackBar: SnackBar,
    private confirm: Confirm,
    private loadingController: LoadingController
  ) {}
  public isShowPassword = false
  public form = new FormGroup({
    email: new FormControl('zengpeilin@bnqkl.net', [Validators.required, Validators.pattern(emailReg)]),
    password: new FormControl('Qq1234', [Validators.required, Validators.pattern(passwordReg)]),
  })

  async submit() {
    if (this.form.status === 'INVALID') return
    const loading = this.loadingController.create()
    try {
      ;(await loading).present()
      const { email, password } = this.form.value
      const res = await this.api.login({ email, password: cryptoSha256(password) })

      if (res.code === 0) {
        if (res.data.status === 1) {
          // 第一次登录，需要修改密码
          this.confirm.open({
            style: 'float',
            floatConfig: {
              title: 'login.firstLogin',
              content: 'login.modifyPasswordOnFirstLogin',
              actions: [
                {
                  text: 'login.gotoModify',
                  action: () => {
                    this.router.navigate(['login', 'reset', 'null'])
                  },
                },
              ],
            },
          })
        } else {
          this.appService.setUserInfo(Object.assign({}, { email }, res.data))
          this.router.navigate(['nodes', 'chain-list'])
        }
      } else {
        this.snackBar.error(`Res${res.code}`)
      }
    } catch (e) {
    } finally {
      ;(await loading).dismiss()
    }
    // this.router.navigate(['../'])
  }
}
