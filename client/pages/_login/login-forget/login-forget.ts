import { AfterViewInit, Component, ViewChild } from '@angular/core'
import { FormControl, FormGroup, FormGroupDirective, Validators } from '@angular/forms'
import { Router } from '@angular/router'
import { Api } from '@app/app.api'

import { AppService } from '@app/app.service'
import './login-forget.scss'


@Component({
  selector: 'login-forget',
  templateUrl: 'login-forget.html',
})
export class LoginForget implements AfterViewInit {
  @ViewChild(FormGroupDirective) formDirective
  @ViewChild('sliderVerify', { static: true }) sliderVerify
  constructor(private api: Api, private router: Router, private appService: AppService) {
  }
  ngAfterViewInit() {
    const sub = this.sliderVerify.verify.asObservable().subscribe(res => {
      if (res) {
        sub.unsubscribe()
        this.router.navigate(['login', 'verify', this.form.value.email])
      }
    })
  }

  public form = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email])
  })
  submit() {
    if (this.form.status === 'INVALID') return
    const value = this.form.value
  }
}
