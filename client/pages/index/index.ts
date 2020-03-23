import { Component, OnInit, ViewChild } from '@angular/core'
import { MatSnackBar } from '@angular/material/snack-bar'
import { Api } from '@app/app.api'
import { Router } from '@angular/router'
import { FormControl, FormGroup, FormGroupDirective, Validators } from '@angular/forms'

import './index.scss'
@Component({
  selector: 'index',
  templateUrl: 'index.html'
})
export class Index implements OnInit {
  constructor(private api: Api, private snackBar: MatSnackBar, private router: Router) {
  }
  public userInfo: {
    authority: string
    user: string,
    status?: number
  } = {
      authority: '',
      user: ''
    }
  passwordForm = new FormGroup({
    oldPasswordControl: new FormControl('', [
      Validators.required
    ]),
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
  @ViewChild(FormGroupDirective) passwordFormDirective

  async ngOnInit() {
    const { data } = await this.api.getUserInfo();
    this.userInfo = data;
  }
  async setDelegate() {
    const res = await this.api.setDelegate()
    if (res.status === 200) {
      this.snackBar.open(res.msg, '关闭', { duration: 2000 })
    }
  }
  async unSetDelegate() {
    const res = await this.api.unSetDelegate()
    if (res.status === 200) {
      this.snackBar.open(res.msg, '关闭', { duration: 2000 })
    }
  }
  async logout() {
    const res = await this.api.logout()
    if (res.status === 200) {
      this.snackBar.open('退出成功', '关闭', { duration: 2000 })
      this.router.navigate(['login'])
    }
  }
  async setSystemKey() {
    if (this.passwordForm.status === 'INVALID') {
      return
    }
    const systemKey = this.passwordForm.controls['oldPasswordControl'].value
    const systemKeyNew = this.passwordForm.controls['newPasswordControl'].value
    const res = await this.api.setSystemKey({ systemKey, systemKeyNew })
    if (res.status !== 200) {
      this.snackBar.open(res.msg, '关闭', { duration: 2000 })
    } else {
      if (res.msg.includes('受托人设置密码成功')) {
        this.passwordFormDirective.resetForm()
        this.snackBar.open(res.msg || '操作成功', '关闭', { duration: 2000 })
      } else {
        this.snackBar.open(res.msg || '操作失败', '关闭', { duration: 2000 })
      }
    }
  }
}
