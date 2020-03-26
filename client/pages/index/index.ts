import { Component, HostBinding, OnInit, ViewChild } from '@angular/core'
import { animate, state, style, transition, trigger } from '@angular/animations'
import { FormControl, FormGroup, FormGroupDirective, Validators } from '@angular/forms'
import { MatSnackBar } from '@angular/material/snack-bar'
import { Api } from '@app/app.api'
import { Router } from '@angular/router'
import { slideInOutAnimation } from '@helpers/animations'


import './index.scss'
// if (typeof self === 'object' && self.self === self && self || typeof global === 'object' && global.global === global && global || this) {


let perf
if (this == window) {
  try {
    perf = require('perf_hooks').performance
  } catch (e) {
    console.log(e)
  }
} else {
  perf = performance
}
@Component({
  selector: 'index',
  templateUrl: 'index.html',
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
export class Index implements OnInit {
  @HostBinding('@routeAnimation') routeAnimation = true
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
  public showCard: boolean = false
  public cardTitle: string = ''
  public cardContent: string = ''
  public failInfo: any[] = []
  public succInfo: any[] = []
  public showPassCard: boolean = false
  public passCardTitle: string = '修改密码'
  public passCardContent: string = ''
  public passFailInfo: any[] = []
  public passSuccInfo: any[] = []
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
    this.userInfo = await this.api.getUserInfo();
  }
  async setDelegate() {
    this.showCard = false
    const res = await this.api.setDelegate()
    if (res.status === 1) {
      this.cardTitle = '绑定受托人'
      this.cardContent = res.msg
      this.showCard = true
      this.failInfo = res.failInfo || []
      this.succInfo = res.succInfo || []
      this.snackBar.open(res.msg, '关闭', { duration: 2000 })
    }
  }
  async unSetDelegate() {
    this.showCard = false
    const res = await this.api.unSetDelegate()
    if (res.status === 1) {
      this.cardTitle = '解绑受托人'
      this.cardContent = res.msg
      this.showCard = true
      this.failInfo = res.failInfo || []
      this.succInfo = res.succInfo || []
      this.snackBar.open(res.msg, '关闭', { duration: 2000 })
    }
  }
  async logout() {
    const res = await this.api.logout()
    if (res.status === 1) {
      this.snackBar.open('退出成功', '关闭', { duration: 2000 })
      this.router.navigate(['login'])
    }
  }
  async setSystemKey() {
    if (this.passwordForm.status === 'INVALID') {
      return
    }
    this.showPassCard = false
    const systemKey = this.passwordForm.controls['oldPasswordControl'].value
    const systemKeyNew = this.passwordForm.controls['newPasswordControl'].value
    const res = await this.api.setSystemKey({ systemKey, systemKeyNew })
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
  resetForm() {
    setTimeout(() => {
      this.passwordFormDirective.resetForm()
    })
  }
  closeCard() {
    this.showCard = false
  }
}
