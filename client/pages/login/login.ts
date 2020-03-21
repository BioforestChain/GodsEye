import { Component, OnInit } from "@angular/core";
import { FormControl, Validators } from '@angular/forms'
import { ErrorStateMatcher } from '@angular/material/core'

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
  constructor() {
  }
  ngOnInit() {

  }
}
