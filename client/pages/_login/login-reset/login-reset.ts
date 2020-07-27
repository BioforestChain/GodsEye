import { Component, ViewChild } from '@angular/core'
import { FormControl, FormGroup, FormGroupDirective, Validators } from '@angular/forms'
import { ActivatedRoute, Router } from '@angular/router'
import { Api } from '@app/app.api'

import './login-reset.scss'
import { cryptoSha256, passwordReg } from '@helpers/utils'
import { MatSnackBar } from '@angular/material/snack-bar'


@Component({
  selector: 'login-reset',
  templateUrl: 'login-reset.html',
})
export class LoginReset {
  @ViewChild(FormGroupDirective) formDirective
  public form = new FormGroup({
    newPassword: new FormControl('', [Validators.required, Validators.pattern(passwordReg)], [(control) => {
      this.form.controls['newPassword2'].updateValueAndValidity()
      if (this.form.controls['oldPassword'] && this.form.controls['oldPassword'].value === control.value) {
        return Promise.resolve({ same: true })
      }
      return Promise.resolve(null)
    }]),
    newPassword2: new FormControl(
     '',
     [Validators.required],
     (control) => {
       if (control.value !== this.form.controls['newPassword'].value) {
         return Promise.resolve({ same: true })
       }
       return Promise.resolve(null)
      }
    )
  })
  public isShowPassword = false
  public email
  constructor(private api: Api, private router: Router, private route: ActivatedRoute, private snackBar: MatSnackBar) {
    this.email = this.route.snapshot.paramMap.get('email')
    if (this.email === 'null') {
      this.form.addControl('oldPassword', new FormControl('', [Validators.required], [(control) => {
        this.form.controls['newPassword'].updateValueAndValidity()
        return Promise.resolve(null)
      }]))
    }
  }

  async submit() {
    if (this.form.status === 'INVALID') return
    if (this.email === 'null') {
      const { oldPassword, newPassword } = this.form.value
      const res = await this.api.changePassword({ oldPassword: cryptoSha256(oldPassword), newPassword: cryptoSha256(newPassword) })
      if (res.code === 1) {
        this.router.navigate(['nodes'])
      } else {
        this.snackBar.open(res.code, '关闭', { duration: 1000 })
      }
    } else {
      const { newPassword } = this.form.value
      const res = await this.api.resetPassword({ email: this.email,  newPassword: cryptoSha256(newPassword) })
      if (res.code === 1) {
        this.router.navigate(['nodes'])
      } else {
        this.snackBar.open(res.code, '关闭', { duration: 1000 })
      }
    }
  }
}
