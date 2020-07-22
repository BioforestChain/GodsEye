import { Component, ViewChild } from '@angular/core'
import { FormControl, FormGroup, FormGroupDirective, Validators } from '@angular/forms'
import { Router } from '@angular/router'
import { Api } from '@app/app.api'

import { AppService } from '@app/app.service'
import './login-account.scss'


@Component({
  selector: 'login-account',
  templateUrl: 'login-account.html',
})
export class LoginAccount {
  @ViewChild(FormGroupDirective) formDirective

  constructor(private api: Api, private router: Router, private appService: AppService) {
  }
  public isShowPassword = false
  public form = new FormGroup({
    username: new FormControl('', [Validators.required],
      (control) => {
        return Promise.resolve(null)
      },
    ),
    password: new FormControl('', [Validators.required],
      (control) => {
        return Promise.resolve(null)
      },
    ),
  })

  submit() {
    if (this.form.status === 'INVALID') return
    const value = this.form.value
    console.log(value)
    // this.router.navigate(['../'])
  }
}
