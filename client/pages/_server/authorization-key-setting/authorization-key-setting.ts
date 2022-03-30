import { Component, OnInit, ViewChild } from '@angular/core'
import { FormGroupDirective, FormGroup, FormControl, Validators } from '@angular/forms'
import { Api } from '@app/app.api'
import { AppService } from '@app/app.service'
import { DB } from '@helpers/db'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { mapp2pProtocolHelper } from '@helpers/mapp2p-protocol'
import { SnackBar } from '@helpers/snackbar'
import { cryptoSha256, getAddressFromSecret } from '@helpers/utils'
import { LoadingController, NavController, ViewWillEnter } from '@ionic/angular'

import './authorization-key-setting.scss'

@Component({
  selector: 'authorization-key-setting',
  templateUrl: 'authorization-key-setting.html',
})
export class AuthorizationKeySetting implements ViewWillEnter {
  @ViewChild(FormGroupDirective) formDirective
  form = new FormGroup({
    secret: new FormControl('', [Validators.required]),
  })
  publicKey: string
  isEditing = false
  loading = false
  constructor(
    private api: Api,
    private loadingController: LoadingController,
    private snackBar: SnackBar,
    private nav: NavController,
    private appService: AppService,
    private db: DB
  ) { }
  async ionViewWillEnter() {
    this.loading = true
    const res = await this.api.getAuthorizeKey()
    this.loading = false
    this.publicKey = res.data
    if (res.code !== 0) {
      this.snackBar.error(`r_${res.code}`)
      this.nav.back()
    }
    if (!this.publicKey) {
      // 没有公钥的话， 就直接进入编辑模式
      this.isEditing = true
    }
  }
  async save() {
    if (this.form.status !== 'VALID') {
      this.snackBar.error('密钥不能为空。')
      return
    }
    this.loading = true
    const userInfo = this.appService.getUserInfo()
    const { password } = await this.db.users.getUser(userInfo.uid)

    const { secret } = this.form.value
    const address = await getAddressFromSecret(secret, 'b')
    const key = await mapp2pProtocolHelper.encrypt(await cryptoSha256(password), secret)
    const res = await this.api.setAuthorizeKey({ key, address })
    this.loading = false
    if (res.code === 0) {
      this.snackBar.success('设置成功')
      this.nav.back()
    } else {
      this.snackBar.success(`r_${res.code}`)
    }
  }
  /**
   * 
   * @param isEditing 
   * @param form 
   * @returns editStatus
   */
  getEditStatus(isEditing, form, flag) {
    if (flag) {
      return isEditing && form.status === 'VALID'
    }
    return isEditing && form.status !== 'VALID'
  }
}
