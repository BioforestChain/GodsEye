import { Component, ViewChild } from '@angular/core'
import { FormControl, FormGroup, FormGroupDirective, Validators } from '@angular/forms'
import { ActivatedRoute, Router } from '@angular/router'
import { Api } from '@app/app.api'

import { AppService } from '@app/app.service'
import './login-reset.scss'


@Component({
  selector: 'login-reset',
  templateUrl: 'login-reset.html',
})
export class LoginReset {
  @ViewChild(FormGroupDirective) formDirective
  public email
  constructor(private api: Api, private router: Router, private route: ActivatedRoute) {
    this.email = this.route.snapshot.paramMap.get('email')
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
