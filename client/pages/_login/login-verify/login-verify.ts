import { Component, ViewChild } from '@angular/core'
import { FormControl, FormGroup, FormGroupDirective, Validators } from '@angular/forms'
import { Router } from '@angular/router'
import { Api } from '@app/app.api'

import { AppService } from '@app/app.service'
import './login-verify.scss'


@Component({
  selector: 'login-verify',
  templateUrl: 'login-verify.html',
})
export class LoginVerify {
  @ViewChild(FormGroupDirective) formDirective

  constructor(private api: Api, private router: Router, private appService: AppService) {
  }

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
  }
}
