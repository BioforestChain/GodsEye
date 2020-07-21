import { Component, ViewChild } from '@angular/core'
import { FormControl, FormGroup, FormGroupDirective, Validators } from '@angular/forms'
import { Router } from '@angular/router'
import { Api } from '@app/app.api'

import { AppService } from '@app/app.service'
import './login-forget.scss'


@Component({
  selector: 'login-forget',
  templateUrl: 'login-forget.html',
})
export class LoginForget {
  @ViewChild(FormGroupDirective) formDirective

  constructor(private api: Api, private router: Router, private appService: AppService) {
  }

  public form = new FormGroup({
    email: new FormControl('', [Validators.required],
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
