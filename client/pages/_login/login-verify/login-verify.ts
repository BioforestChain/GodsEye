import { AfterViewInit, Component, OnDestroy, ViewChild } from '@angular/core'
import { FormGroupDirective } from '@angular/forms'
import { ActivatedRoute, Router } from '@angular/router'
import { Location } from '@angular/common'
import { Api } from '@app/app.api'

import './login-verify.scss'


@Component({
  selector: 'login-verify',
  templateUrl: 'login-verify.html',
})
export class LoginVerify implements AfterViewInit, OnDestroy {
  @ViewChild(FormGroupDirective) formDirective
  @ViewChild('input') input

  public email
  public code
  public codeError = false
  public waitingReSend = 60
  public timer
  constructor(
    private api: Api,
    private router: Router,
    private route: ActivatedRoute,
    private location: Location,
  ) {
    this.email = this.route.snapshot.paramMap.get('email')
    if (!this.email) this.back()
  }
  ngAfterViewInit () {
    this.timer = setInterval(() => {
      this.waitingReSend--
      if (this.waitingReSend === 0) {
        clearInterval(this.timer)
      }
    }, 1000)
  }
  focusInput() {
    this.input.nativeElement.focus()
  }
  inputChange(event) {
    this.code = event.target.value
    if ((this.code && this.code.toString()[5])) {
      console.log(this.code)
    }
  }
  getCode() {
    if (this.waitingReSend > 0) return

  }
  back() {
    this.location.back()
  }
  ngOnDestroy() {
    this.timer && clearInterval(this.timer)
  }
}
