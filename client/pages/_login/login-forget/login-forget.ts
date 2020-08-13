import { AfterViewInit, Component, OnDestroy, ViewChild } from '@angular/core'
import { FormControl, FormGroup, FormGroupDirective, Validators } from '@angular/forms'
import { Router } from '@angular/router'
import { Api } from '@app/app.api'
import { MatSnackBar } from '@angular/material/snack-bar'

import './login-forget.scss'
import { SnackBar } from '@helpers/snackbar'
import { emailReg } from '@helpers/utils'
import { LoadingController } from '@ionic/angular'

@Component({
  selector: 'login-forget',
  templateUrl: 'login-forget.html',
})
export class LoginForget implements AfterViewInit, OnDestroy {
  @ViewChild(FormGroupDirective) formDirective
  @ViewChild('sliderVerify', { static: true }) sliderVerify
  @ViewChild('emailInput') emailInput
  resetSliderVerify = false
  sub
  constructor(private api: Api, private router: Router, private snackBar: SnackBar, private loadingController: LoadingController) {}
  ngAfterViewInit() {
    this.sub = this.sliderVerify.verify.asObservable().subscribe(async res => {
      this.resetSliderVerify = false
      if (res) {
        const email = this.form.value.email
        const loading = this.loadingController.create()
        ;(await loading).present()
        const res = await this.api.getVerificationCode({ email }).finally(() => {
          this.resetSliderVerify = true
        })
        ;(await loading).dismiss()
        if (res.code === 0) {
          this.router.navigate(['login', 'verify', email])
        } else {
          this.snackBar.error(`r_${res.code}`)
        }
      }
    })
  }
  handleEmailKeyUp(event) {
    event.currentTarget.value = event.currentTarget.value.replace(/[\u4E00-\u9FA5]|[\uFE30-\uFFA0]/g, '')
  }

  public form = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.pattern(emailReg)]),
  })
  ngOnDestroy() {
    this.sub && this.sub.unsubscribe()
  }
}
