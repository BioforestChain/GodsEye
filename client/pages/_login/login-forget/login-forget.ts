import { AfterViewInit, Component, ViewChild } from '@angular/core'
import { FormControl, FormGroup, FormGroupDirective, Validators } from '@angular/forms'
import { Router } from '@angular/router'
import { Api } from '@app/app.api'
import { MatSnackBar } from '@angular/material/snack-bar'

import './login-forget.scss'


@Component({
  selector: 'login-forget',
  templateUrl: 'login-forget.html',
})
export class LoginForget implements AfterViewInit {
  @ViewChild(FormGroupDirective) formDirective
  @ViewChild('sliderVerify', { static: true }) sliderVerify
  constructor(private api: Api, private router: Router, private snackBar: MatSnackBar) {
  }
  ngAfterViewInit() {
    const sub = this.sliderVerify.verify.asObservable().subscribe(async res => {
      if (res) {
        const email = this.form.value.email
        sub.unsubscribe()
        const res = await this.api.getVerificationCode({ email })
        if (res.code === 1) {
          this.router.navigate(['login', 'verify', email])
        } else {
          this.snackBar.open(res.code, '关闭', { duration: 1000 })
        }
      }
    })
  }

  public form = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email])
  })
}
