import { Component } from '@angular/core'

import './server-shutdown.scss'
import { Api } from '@app/app.api'
import { Router } from '@angular/router'
import { SnackBar } from '@helpers/snackbar'
import { FormGroup, FormControl, Validators } from '@angular/forms'
import { passwordReg, cryptoSha256 } from '@helpers/utils'
import { LoadingController, NavController } from '@ionic/angular'
import { asyncLoadingGenerator } from '@helpers/decorators'

@Component({
  selector: 'server-shutdown',
  templateUrl: 'server-shutdown.html',
})
export class ServerShutdown {
  constructor(private api: Api, private snackBar: SnackBar, private nav: NavController, private loadingController: LoadingController) {}
  isShowPassword = false
  loading = false
  form = new FormGroup({
    password: new FormControl('', [Validators.required, Validators.pattern(passwordReg)]),
  })
  get canSubmit() {
    return this.form.status === 'VALID'
  }
  reset(field: string) {
    this.form.controls[field].reset('')
  }
  
  async handleShutdownServer() {
    this.loading = true
    const password = await cryptoSha256(this.form.value.password)
    const res = await this.api.shutdown({ password })
    this.loading = false
    if (res.code === 0) {
      this.snackBar.success(`操作成功`)
      this.nav.navigateRoot(['server'])
    } else {
      this.snackBar.error(`r_${res.code}`)
    }
  }
}
