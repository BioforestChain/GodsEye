import { Component, NgZone, ViewChild } from '@angular/core'
import { Api, ApiAuthorizationRecord } from '@app/app.api'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { SnackBar } from '@helpers/snackbar'
import { LoadingController, NavController, ViewWillEnter } from '@ionic/angular'

import { AppService } from '@app/app.service'
import { FormControl, FormGroup, FormGroupDirective, Validators } from '@angular/forms'
import './notice-management.scss'
import { GetMinMaxScope } from '@helpers/utils'

@Component({
  selector: 'notice-management',
  templateUrl: 'notice-management.html',
})
export class NoticeManagement implements ViewWillEnter {
  constructor(
    private nav: NavController,
    private snackBar: SnackBar,
    private api: Api,
    public appService: AppService,
    private loadingController: LoadingController
  ) {}
  loading = false
  getMinMaxScope = GetMinMaxScope;
  @ViewChild(FormGroupDirective) formDirective
  form = new FormGroup({
    cpu: new FormControl('', [Validators.required, Validators.min(1), Validators.max(100)]),
    disk: new FormControl('', [Validators.required, Validators.min(1), Validators.max(100)]),
    memory: new FormControl('', [Validators.required, Validators.min(1), Validators.max(100)]),
    behindHeight: new FormControl('', [Validators.required, Validators.min(1)]),
    emailEnable: new FormControl(true, [Validators.required]),
    noticeCycle: new FormControl(12, [Validators.required, Validators.min(1), Validators.max(72)]),
  })
  changeEmailEnable() {
    const control = this.form.get('noticeCycle')
    if (control.hasError('required') || control.hasError('min') || control.hasError('max')) {
      control.setValue('1')
    }
  }
  async ionViewWillEnter() {
    this.loading = true
    Object.keys(this.form.controls).forEach(key=>{
      this.form.controls[key].setErrors(null)
    })
    const res = await this.api.getNoticeConfig()
    this.loading = false
    if (res.code === 0) {
      this.form.setValue(res.data)
    } else {
      this.snackBar.error(`r_${res.code}`)
    }
  }
  get canSubmit() {
    return this.form.status === 'VALID'
  }
  async submit() {
    if (!this.canSubmit) {
      return
    }
    this.loading = true
    const value = this.form.value
    const res = await this.api.setNoticeConfig(value)
    this.loading = false
    if (res.code === 0) {
      this.snackBar.success('设置成功')
      this.nav.back()
    } else {
      this.snackBar.error(`r_${res.code}`)
    }
  }
}
