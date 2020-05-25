import { Component, HostBinding, OnInit } from '@angular/core'
import { FormControl, Validators } from '@angular/forms'
import { ErrorStateMatcher } from '@angular/material/core'
import { Router } from '@angular/router'
import { MatSnackBar } from '@angular/material/snack-bar'
import { Api } from '@app/app.api'
import { slideInOutAnimation } from '@helpers/animations'
// import CryptoJS from 'crypto-js'
import sha256 from 'crypto-js/sha256'

import './login.scss'

@Component({
  selector: 'login',
  templateUrl: 'login.html',
  animations: [
    slideInOutAnimation
  ]
})
export class Login {
  @HostBinding('@routeAnimation') routeAnimation = true
  usernameFormControl = new FormControl('', [
    Validators.required
  ])
  passwordFormControl = new FormControl('', [
    Validators.required
  ])
  username = new ErrorStateMatcher()
  password = new ErrorStateMatcher()
  public showLoading: boolean = false
  constructor(
    private api: Api,
    private snackBar: MatSnackBar,
    private router: Router
  ) {
  }
  async submit() {
    if (this.usernameFormControl.status === 'INVALID') {
      return
    }
    if (this.passwordFormControl.status === 'INVALID') {
      return
    }
    this.showLoading = true
    const username = this.usernameFormControl.value
    const password = this.passwordFormControl.value //123
    // const a = new TextEncoder().encode(password)
    // const aa = await crypto.subtle.digest('SHA-256', a)
    // const aaa = Array.from(new Uint8Array(aa))
    // const aaaa = aaa.map(x => x.toString(16).padStart(2, '0')).join('')
    const aaaa = sha256(password).toString()
    const res = await this.api.login({ username, password: aaaa }).finally(() => this.showLoading = false)
    if (res.status !== 1) {
      this.snackBar.open('登录失败，账户或者密码有误，请重新输入', '关闭', { duration: 2000 })
    } else {
      this.snackBar.open('登录成功', '关闭', { duration: 2000 })
      this.router.navigate(['tabs'])
    }
  }
}
