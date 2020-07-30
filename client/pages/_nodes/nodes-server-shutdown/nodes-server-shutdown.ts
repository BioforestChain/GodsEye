import { Component, OnInit } from '@angular/core'

import './nodes-server-shutdown.scss'
import { Api } from '@app/app.api'
import { Router } from '@angular/router'
import { SnackBar } from '@helpers/snackbar'
import { FormGroup, FormControl, Validators } from '@angular/forms'
import { passwordReg, cryptoSha256 } from '@helpers/utils'
import { LoadingController } from '@ionic/angular'

@Component({
  selector: 'nodes-server-shutdown',
  templateUrl: 'nodes-server-shutdown.html',
})
export class NodesServerShutdown {
  constructor(private api: Api, private snackBar: SnackBar, private router: Router, private loadingController: LoadingController) {}
  isShowPassword = false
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
    const loading = this.loadingController.create()
    try {
      ;(await loading).present()
      const { password } = this.form.value
      const cryptedPassword = cryptoSha256(password)
      const res = await this.api.shutdown({ password:cryptedPassword })
      if (res.code === 0) {
        this.snackBar.success(`操作成功`)
        this.router.navigate(['server'])
      } else {
        this.snackBar.error(`Res${res.code}`)
      }
    } catch (e) {
    } finally {
      ;(await loading).dismiss()
    }
  }
}
