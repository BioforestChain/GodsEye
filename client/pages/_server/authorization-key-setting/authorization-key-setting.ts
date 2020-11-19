import { Component, OnInit, ViewChild } from '@angular/core'
import { FormGroupDirective, FormGroup, FormControl, Validators } from '@angular/forms'
import { Api } from '@app/app.api'
import { AppService } from '@app/app.service'
import { DB } from '@helpers/db'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { mapp2pProtocolHelper } from '@helpers/mapp2p-protocol'
import { SnackBar } from '@helpers/snackbar'
import { cryptoSha256 } from '@helpers/utils'
import { LoadingController, NavController, ViewWillEnter } from '@ionic/angular'

import './authorization-key-setting.scss'

@Component({
  selector: 'authorization-key-setting',
  templateUrl: 'authorization-key-setting.html',
})
export class AuthorizationKeySetting {
  @ViewChild(FormGroupDirective) formDirective
  form = new FormGroup({
    secret: new FormControl('', [Validators.required]),
  })
  constructor(
    private api: Api,
    private loadingController: LoadingController,
    private snackBar: SnackBar,
    private nav: NavController,
    private appService: AppService,
    private db: DB
  ) {}
  @asyncLoadingGenerator()
  async save() {
    if (this.form.status !== 'VALID') {
      return
    }
    const userInfo = this.appService.getUserInfo()
    const { password } = await this.db.users.getUser(userInfo.uid)

    const { secret } = this.form.value
    const key = await mapp2pProtocolHelper.encrypt(await cryptoSha256(password), secret)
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
