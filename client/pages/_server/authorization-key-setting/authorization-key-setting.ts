import { Component, OnInit, ViewChild } from '@angular/core'
import { FormGroupDirective, FormGroup, FormControl, Validators } from '@angular/forms'
import { Api } from '@app/app.api'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { SnackBar } from '@helpers/snackbar'
import { LoadingController, NavController, ViewWillEnter } from '@ionic/angular'

import './authorization-key-setting.scss'

@Component({
  selector: 'authorization-key-setting',
  templateUrl: 'authorization-key-setting.html',
})
export class AuthorizationKeySetting implements ViewWillEnter {
  @ViewChild(FormGroupDirective) formDirective
  form = new FormGroup({
    key: new FormControl('', [Validators.required]),
  })
  constructor(private api: Api, private loadingController: LoadingController, private snackBar: SnackBar, private nav: NavController) {}
  @asyncLoadingGenerator()
  async ionViewWillEnter() {
    const res = await this.api.getAuthorizeKey()
    if (res.code !== 0) {
      this.snackBar.error(`r_${res.code}`)
      return
    }
    this.form.setValue({ key: res.data })
  }
  @asyncLoadingGenerator()
  async save() {
    if (this.form.status !== 'VALID') {
      return
    }
    const { key } = this.form.value
    const res = await this.api.setAuthorizeKey({ key })
    if (res.code === 0) {
      this.snackBar.success('设置成功')
      setTimeout(() => {
        this.nav.back()
      }, 1000)
    } else {
      this.snackBar.success(`r_${res.code}`)
    }
  }
}
