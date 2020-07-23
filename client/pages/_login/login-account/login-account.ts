import { Component, ViewChild } from '@angular/core'
import { FormControl, FormGroup, FormGroupDirective, Validators } from '@angular/forms'
import { Router } from '@angular/router'
import { Api } from '@app/app.api'

import { AppService } from '@app/app.service'
import './login-account.scss'
import { cryptoSha256 } from '@helpers/utils'
import { MatSnackBar } from '@angular/material/snack-bar'
import { MatDialog } from '@angular/material/dialog'
import { SimpleDialog } from '@components/simple-dialog/simple-dialog'


@Component({
  selector: 'login-account',
  templateUrl: 'login-account.html',
})
export class LoginAccount {
  @ViewChild(FormGroupDirective) formDirective

  constructor(private api: Api, private router: Router, private snackBar: MatSnackBar, private dialog: MatDialog) {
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
    if (res.code === 0) {
      this.snackBar.open('登录成功', '关闭', { duration: 1000 })
      if (res.data.role === 1) {
        // 第一次登录，需要修改密码
        const sub = this.dialog.open(SimpleDialog, { data: { content: 'loginFirstTime', btn1: 'toModify' } }).afterClosed().subscribe(async confirm => {
          sub.unsubscribe()
          if (confirm) {
            this.router.navigate(['login', 'reset', 'null'])
          }
        })
      } else {
        this.router.navigate(['nodes', 'chain-list'])
      }
    } else {
      this.snackBar.open(res.code, '关闭', { duration: 1000 })
    }
    // this.router.navigate(['../'])
  }
}
