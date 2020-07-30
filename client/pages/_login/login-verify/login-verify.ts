import { AfterViewInit, Component, OnDestroy, ViewChild } from '@angular/core'
import { FormGroupDirective } from '@angular/forms'
import { ActivatedRoute, Router } from '@angular/router'
import { Location } from '@angular/common'
import { Api } from '@app/app.api'

import './login-verify.scss'
import { SnackBar } from '@helpers/snackbar'
import { LoadingController } from '@ionic/angular'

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
  private lastVCodeSentTime
  constructor(
    private api: Api,
    private router: Router,
    private route: ActivatedRoute,
    private location: Location,
    private snackBar: SnackBar,
    private loadingController: LoadingController
  ) {
    this.email = this.route.snapshot.paramMap.get('email')
    if (!this.email) this.back()
  }
  ngAfterViewInit() {
    this.waitingReSend=this.remainingSecs
    this.startTimer()
  }

  focusInput() {
    this.input.nativeElement.focus()
  }
  async inputChange(event) {
    this.code = event.target.value
    if (this.code && this.code[5]) {
      await this.doSendCode()
    }
  }
  get remainingSecs() {
    const expiredMills = Date.now() - this.lastVCodeSentTime
    if (!Number.isNaN(expiredMills)) {
      const expiredSecs = Math.round(expiredMills / 1000)
      const remainingSecs = 60 - expiredSecs
      if (remainingSecs < 0) {
        return 0
      } else {
        return remainingSecs
      }
    } else {
      return 0
    }
  }
  startTimer() {
    const storageKey =`${this.email}_vCodeTimestamp`
    let s = localStorage.getItem(storageKey)
    const now = Date.now()
    if (!s) {
      localStorage.setItem(storageKey, `${now}`)
      s = `${now}`
    }
    this.lastVCodeSentTime = Number.parseInt(s)
    if (this.remainingSecs === 0) {
      localStorage.setItem(storageKey, `${now}`)
      this.lastVCodeSentTime = now
    }

    this.timer = setInterval(() => {
      this.waitingReSend = this.remainingSecs
      if (this.waitingReSend === 0) {
        clearInterval(this.timer)
      }
    }, 1000)
  }
  async doSendCode() {
    const loading = this.loadingController.create()
    try {
      ;(await loading).present()
      const res = await this.api.verificationCode({ email: this.email, code: this.code })
      if (res.code === 0) {
        this.router.navigate(['login', 'reset', this.email])
      } else {
        this.snackBar.error(`Res${res.code}`)
      }
    } catch (e) {
    } finally {
      ;(await loading).dismiss()
    }
  }
  async doGetCode() {
    const loading = this.loadingController.create()
    try {
      ;(await loading).present()
      const res = await this.api.getVerificationCode({ email: this.email })
      if (res.code === 0) {
        this.startTimer()
      } else {
        this.snackBar.error(`Res${res.code}`)
      }
    } catch (e) {
    } finally {
      ;(await loading).dismiss()
    }
  }
  async getCode() {
    if (this.waitingReSend > 0) return
    await this.doGetCode()
  }
  back() {
    this.location.back()
  }
  ngOnDestroy() {
    this.timer && clearInterval(this.timer)
  }
}
