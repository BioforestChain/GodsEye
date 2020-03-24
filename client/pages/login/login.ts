import { Component, HostBinding, OnInit } from '@angular/core'
import { FormControl, Validators } from '@angular/forms'
import { ErrorStateMatcher } from '@angular/material/core'
import { Api } from '@app/app.api'
import { MatSnackBar } from '@angular/material/snack-bar'
import { Router } from '@angular/router'
import { slideInOutAnimation } from '@helpers/animations'

import './login.scss'

@Component({
  selector: 'login',
  templateUrl: 'login.html',
  animations: [
    slideInOutAnimation
  ]
})
export class Login implements OnInit {
  @HostBinding('@routeAnimation') routeAnimation = true
  usernameFormControl = new FormControl('', [
    Validators.required
  ])
  passwordFormControl = new FormControl('', [
    Validators.required
  ])
  username = new ErrorStateMatcher()
  password = new ErrorStateMatcher()
  constructor(
    private api: Api,
    private snackBar: MatSnackBar,
    private router: Router
  ) {
  }
  ngOnInit() {

  }
  async submit() {
    if (this.usernameFormControl.status === 'INVALID') {
      return
    }
    if (this.passwordFormControl.status === 'INVALID') {
      return
    }
    const username = this.usernameFormControl.value
    const password = this.passwordFormControl.value
    const res = await this.api.login({ username, password })
    if (res.status !== 200) {
      this.snackBar.open('登录失败，账户或者密码有误，请重新输入', '关闭', { duration: 2000 })
    } else {
      this.snackBar.open('登录成功', '关闭', { duration: 2000 })
      this.router.navigate(['index'])
    }
  }
}
