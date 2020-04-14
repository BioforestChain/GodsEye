import { Component, HostBinding, ViewChild } from '@angular/core'
import './batch-password.scss'
import { FormControl, FormGroup, FormGroupDirective, Validators } from '@angular/forms'
import { MatSnackBar } from '@angular/material/snack-bar'
import { Router } from '@angular/router'
import { MatDialog } from '@angular/material/dialog'
import { animate, state, style, transition, trigger } from '@angular/animations'
import { slideInOutAnimation } from '@helpers/animations'
import { Api } from '@app/app.api'

@Component({
  selector: 'batch-password',
  templateUrl: 'batch-password.html',
  animations: [
    slideInOutAnimation,
    trigger('openClose', [
      state('true', style({ height: '*' })),
      state('false', style({ height: '0px' })),
      transition('true => false', animate(100)),
      transition('false => true', animate(300))
    ])
  ]
})
export class BatchPassword {
  @HostBinding('@routeAnimation') routeAnimation = true
  constructor(private api: Api, private snackBar: MatSnackBar, private router: Router, private dialog: MatDialog) {
  }
  public showPassCard: boolean = false
  public passCardTitle: string = '批量修改密码'
  public passCardContent: string = ''
  public passFailInfo: { message: string, ip: string }[] = []
  public passSuccInfo: { message: string, ip: string }[] = []
  public showLoading: boolean = false
  @ViewChild(FormGroupDirective) passwordFormDirective
  public passwordForm = new FormGroup({
    oldPasswordControl: new FormControl('', [
      Validators.required
    ], () => {
      this.passwordForm.controls['newPasswordControl'].updateValueAndValidity()
      return Promise.resolve(null)
    }),
    newPasswordControl: new FormControl('', [
      Validators.required
    ], [(control) => {
      this.passwordForm.controls['confirmPasswordControl'].updateValueAndValidity()
      if (this.passwordForm.controls['oldPasswordControl'].value === control.value) {
        return Promise.resolve({ same: true })
      }
      return Promise.resolve(null)
    }]),
    confirmPasswordControl: new FormControl('', [
      Validators.required
    ], [(control) => {
      if (this.passwordForm.controls['newPasswordControl'].value === control.value) {
        return Promise.resolve(null)
      }
      return Promise.resolve({ different: true })
    }])
  })
  async setSystemKey() {
    if (this.passwordForm.status === 'INVALID') {
      return
    }
    this.showPassCard = false
    this.showLoading = true
    const { oldPasswordControl: systemKey, newPasswordControl: systemKeyNew } = this.passwordForm.value
    const res = await this.api.setSystemKey({ systemKey, systemKeyNew }).finally(() => this.showLoading = false)
    if (res.status !== 1) {
      this.snackBar.open(res.msg || '操作失败', '关闭', { duration: 2000 })
    } else {
      this.showPassCard = true
      this.passCardContent = res.msg
      this.passFailInfo = res.failInfo
      this.passSuccInfo = res.succInfo
      this.snackBar.open(res.msg || '操作成功', '关闭', { duration: 2000 })
      this.resetForm()
    }
  }
  closePassCard() {
    this.showPassCard = false
  }
  resetForm() {
    setTimeout(() => this.passwordFormDirective.resetForm())
  }
}
