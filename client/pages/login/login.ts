import { Component, OnInit } from "@angular/core";
import { FormControl, Validators } from '@angular/forms'
import { ErrorStateMatcher } from '@angular/material/core'
import { Api } from '@app/app.api'

@Component({
  selector: 'login',
  templateUrl: 'login.html'
})
export class Login implements OnInit {
  usernameFormControl = new FormControl('', [
    Validators.required
  ])
  passwordFormControl = new FormControl('', [
    Validators.required
  ])
  username = new ErrorStateMatcher()
  password = new ErrorStateMatcher()
  constructor(private api: Api) {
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
    debugger
  }
}
