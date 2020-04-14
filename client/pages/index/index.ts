import { Component, HostBinding, OnInit, ViewChild } from '@angular/core'
import { animate, state, style, transition, trigger } from '@angular/animations'
import { FormControl, FormGroup, FormGroupDirective, Validators } from '@angular/forms'
import { MatDialog } from '@angular/material/dialog'
import { MatSnackBar } from '@angular/material/snack-bar'
import { Api } from '@app/app.api'
import { Router } from '@angular/router'
import { slideInOutAnimation } from '@helpers/animations'

import { SimpleDialog } from '@components/simple-dialog/simple-dialog'
import { NodeSecret } from '@components/node-secret/node-secret'

import './index.scss'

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
  constructor(private api: Api, private snackBar: MatSnackBar, private router: Router, private dialog: MatDialog) {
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
  public failInfo: { message: string, ip: string }[] = []
  public succInfo: { message: string, ip: string }[] = []
  public showPassCard: boolean = false
  public passCardTitle: string = '批量修改密码'
  public passCardContent: string = ''
  public passFailInfo: { message: string, ip: string }[] = []
  public passSuccInfo: { message: string, ip: string }[] = []
  public showLoading: boolean = false
  @ViewChild(FormGroupDirective) passwordFormDirective
  passwordForm = new FormGroup({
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
  public netType: string
  async ngOnInit() {
    this.showLoading = true
    this.userInfo = await this.api.getUserInfo()
    const res = await this.api.getNetType().finally(() => this.showLoading = false)
    this.netType = res.netType
  }
  setDelegate() {
    const sub = this.dialog.open(SimpleDialog, { data: { content: '请确认配置文件中的ip列表与受托人列表已配置完毕。', btn1: '确定批量绑定受托人', btn2: '暂不绑定' } }).afterClosed().subscribe(async confirm => {
      sub.unsubscribe()
      if (confirm) {
        this.showLoading = true
        this.showCard = false
        const res = await this.api.setDelegate().finally(() => this.showLoading = false)
        if (res.status === 1) {
          this.cardTitle = '批量绑定受托人'
          this.cardContent = res.msg
          this.showCard = true
          this.failInfo = res.failInfo || []
          this.succInfo = res.succInfo || []
          this.snackBar.open(res.msg, '关闭', { duration: 2000 })
        } else {
          this.snackBar.open(res.msg || '操作失败', '关闭', { duration: 2000 })
        }
      }
    })
  }
  unSetDelegate() {
    const sub = this.dialog.open(SimpleDialog, { data: { content: '请确认配置文件中的ip列表与受托人列表已配置完毕。', btn1: '确定批量解绑受托人', btn2: '暂不解绑' } }).afterClosed().subscribe(async confirm => {
      sub.unsubscribe()
      if (confirm) {
        this.showLoading = true
        this.showCard = false
        const res = await this.api.unSetDelegate().finally(() => this.showLoading = false)
        if (res.status === 1) {
          this.cardTitle = '批量解绑受托人'
          this.cardContent = res.msg
          this.showCard = true
          this.failInfo = res.failInfo || []
          this.succInfo = res.succInfo || []
          this.snackBar.open(res.msg, '关闭', { duration: 2000 })
        } else {
          this.snackBar.open(res.msg || '操作失败', '关闭', { duration: 2000 })
        }
      }
    })
  }
  logout() {
    const sub = this.dialog.open(SimpleDialog, { data: { content: '确定要退出登录吗？', btn1: '确定', btn2: '取消' } }).afterClosed().subscribe(async confirm => {
      sub.unsubscribe()
      if (confirm) {
        this.showLoading = true
        const res = await this.api.logout().finally(() => this.showLoading = false)
        if (res.status === 1) {
          this.snackBar.open('退出成功', '关闭', { duration: 2000 })
          this.router.navigate(['login'])
        }
      }
    })
  }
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
  resetForm() {
    setTimeout(() => this.passwordFormDirective.resetForm())
  }
  async shutdown(flag) {
    if (flag) {
      const sub = this.dialog.open(NodeSecret, {}).afterClosed().subscribe(async password => {
        sub.unsubscribe()
        if (!password) {
          this.snackBar.open('已取消操作', '关闭', { duration: 2000 })
          return
        }
        const res = await this.api.shutDown({ password })
        if (res.status !== 1) {
          this.snackBar.open(res.msg || '操作失败', '关闭', { duration: 2000 })
        } else {
          this.snackBar.open(res.msg || '操作成功', '关闭', { duration: 2000 })
        }
      })
    } else {
      const res = await this.api.cancelShutDown()
      if (res.status !== 1) {
        this.snackBar.open(res.msg || '操作失败', '关闭', { duration: 2000 })
      } else {
        this.snackBar.open(res.msg || '操作成功', '关闭', { duration: 2000 })
      }
    }
  }
  closeCard() {
    this.showCard = false
  }
  closePassCard() {
    this.showPassCard = false
  }
}
