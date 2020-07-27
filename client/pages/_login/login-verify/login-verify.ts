import { AfterViewInit, Component, OnDestroy, ViewChild } from '@angular/core'
import { FormGroupDirective } from '@angular/forms'
import { ActivatedRoute, Router } from '@angular/router'
import { Location } from '@angular/common'
import { Api } from '@app/app.api'

import './login-verify.scss'
import { SnackBar } from '@helpers/snackbar'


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
    private snackBar: SnackBar,
  ) {
    this.email = this.route.snapshot.paramMap.get('email')
    if (!this.email) this.back()
  }
  ngAfterViewInit() {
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
  async inputChange(event) {
    this.code = event.target.value
    if ((this.code && this.code[5])) {
      const res = await this.api.verificationCode({ email: this.email, code: this.code })
      if (res.code === 0) {
        this.router.navigate(['login', 'reset', this.email])
      } else {
        this.snackBar.error(`Res${res.code}`)
      }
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
