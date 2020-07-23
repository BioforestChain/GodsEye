import { Component, ViewChild } from '@angular/core'
import { FormControl, FormGroup, FormGroupDirective, Validators } from '@angular/forms'
import { Router } from '@angular/router'
import { Api } from '@app/app.api'

import { AppService } from '@app/app.service'
import './login-account.scss'
import { cryptoSha256 } from '@helpers/utils'
import { MatSnackBar } from '@angular/material/snack-bar'


@Component({
  selector: 'login-account',
  templateUrl: 'login-account.html',
})
export class LoginAccount {
  @ViewChild(FormGroupDirective) formDirective

  constructor(private api: Api, private router: Router, private snackBar: MatSnackBar) {
  }
  public isShowPassword = false
  public form = new FormGroup({
    email: new FormControl('zengpeilin@bnqkl.net', [
      Validators.required,
      Validators.email
    ]),
    password: new FormControl('123', [Validators.required],
      (control) => {
        return Promise.resolve(null)
      },
    ),
  })

  async submit() {
    if (this.form.status === 'INVALID') return
    const { email, password } = this.form.value
    const res = await this.api.login({ email, password: cryptoSha256(password) })
    this.snackBar.open('请求错误，请稍后重试', '关闭', { duration: 100000, panelClass: 'aa' })
    // this.router.navigate(['../'])
  }
}
