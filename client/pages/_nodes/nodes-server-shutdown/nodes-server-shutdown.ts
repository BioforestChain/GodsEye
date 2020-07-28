import { Component, OnInit } from '@angular/core'

import './nodes-server-shutdown.scss'
import { Api } from '@app/app.api'
import { Router } from '@angular/router'
import { SnackBar } from '@helpers/snackbar'
import { FormGroup, FormControl, Validators } from '@angular/forms'
import { passwordReg } from '@helpers/utils'
import { LoadingController } from '@ionic/angular'

@Component({
  selector: 'nodes-server-shutdown',
  templateUrl: 'nodes-server-shutdown.html',
})
export class NodesServerShutdown implements OnInit {
  constructor(private api: Api, private snackBar: SnackBar, private router: Router, private loadingController: LoadingController) {}
  ngOnInit() {}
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
      await this.api.shutdown({ password })
    } catch (e) {
    } finally {
      ;(await loading).dismiss()
    }
  }
}
