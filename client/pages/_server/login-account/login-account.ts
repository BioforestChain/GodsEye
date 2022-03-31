import { Component, ViewChild } from '@angular/core'
import { FormControl, FormGroup, FormGroupDirective, Validators } from '@angular/forms'
import { Api } from '@app/app.api'

import './login-account.scss'
import { cryptoSha256, passwordReg } from '@helpers/utils'
import { Confirm } from '@helpers/confirm'
import { SnackBar } from '@helpers/snackbar'
import { LoadingController, NavController } from '@ionic/angular'
import { AppService } from '@app/app.service'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { env, USER_ROLE } from '@helpers/constants'
import { DB } from '@helpers/db'
import { ESTORAGE, getLocalStorage } from '@helpers/storage'

@Component({
  selector: 'login-account',
  templateUrl: 'login-account.html',
})
export class LoginAccount {
  @ViewChild(FormGroupDirective) formDirective

  constructor(
    private api: Api,
    private nav: NavController,
    private appService: AppService,
    private snackBar: SnackBar,
    private confirm: Confirm,
    private db: DB,
    private loadingController: LoadingController
  ) { }
  public isShowPassword = false
  public form = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl( '', [Validators.required, Validators.pattern(passwordReg)]),
  })

  loading = false

  ngOnInit() {
    this.setUserName();
  }
  async submit() {
    if (this.form.status === 'INVALID') return
    this.loading = true
    const { email } = this.form.value
    const password = await cryptoSha256(this.form.value.password)
    const res = await this.api.login({ email, password })
    // 获取用户接口数据，并存到sessionStorage
    this.getUserPremission();
    this.loading = false
    if (res.code === 0) {
      this.appService.setUserInfo(Object.assign({}, { email }, res.data))
      if (res.data.status === 1) {
        const sub = this.confirm
          .open({
            type: 'regular',
            title: 'l_firstLogin',
            content: 'l_modifyPasswordOnFirstLogin',
            btn1: '取消',
            btn2: 'l_gotoModify',
          })
          .afterClosed()
          .subscribe(res => {
            sub.unsubscribe()
            if (res) this.nav.navigateForward(['server', 'login-reset', 'null'])
          })
      } else {
        await this.db.users.addUser({ email, password: this.form.value.password, uid: res.data.uid })
        if (res.data.role === USER_ROLE.Developer) {
          this.nav.navigateForward(['server', 'account-detail', email])
        } else {
          this.nav.navigateForward(['server', 'chain-list'])
        }
      }
    } else {
      this.snackBar.error(`r_${res.code}`)
    }
    // this.nav.navigateForward(['../'])
  }
  back() {
    this.nav.navigateBack(['server', 'list'])
  }
  /**
   * 存储用户名下次用
   */
  setUserName() {
    const userInfo  = getLocalStorage(ESTORAGE.userInfo);
    if (!userInfo) return;
    this.form = new FormGroup({
      email: new FormControl(userInfo.email || '', [Validators.required, Validators.email]),
      password: new FormControl( '', [Validators.required, Validators.pattern(passwordReg)]),
    })
  }

  /**
   * 存储用户接口权限
   * @returns 
   */
  async getUserPremission() {
    const res = await this.api.getUserPermission();
    // 0 为没有报错
    if (res.code !== 0) {
      this.snackBar.error(`r_${res.message}`);
      return;
    }
    sessionStorage.setItem(ESTORAGE.userPermissions, JSON.stringify(res.data));
  }
}
