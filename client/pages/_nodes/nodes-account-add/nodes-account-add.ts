import { Component, OnInit, ViewChild } from '@angular/core'

import './nodes-account-add.scss'
import { Api } from '@app/app.api'
import { Router } from '@angular/router'
import { SnackBar } from '@helpers/snackbar'
import { FormControl, FormGroup, FormGroupDirective, Validators } from '@angular/forms'
import { FanyiPipe } from '@pipes/fanyi/fanyi'
import { AppService } from '@app/app.service'
import { emailReg } from '@helpers/utils'
import { ViewWillEnter, LoadingController } from '@ionic/angular'

// enum ROLE {
//   /**超级管理员 */
//   SUPER_ADMIN = 3,
//   /**管理员 */
//   ADMIN = 1,
//   /**用户 */
//   USER = 0,
// }


@Component({
  selector: 'nodes-account-add',
  templateUrl: 'nodes-account-add.html',
})
export class NodesAccountAdd implements ViewWillEnter {
  @ViewChild(FormGroupDirective) formDirective
  ADMIN = 'account.admin'
  USER = 'account.normalUser'
  get nameKey() {
    const n= this.role === 1 ? this.ADMIN : this.USER
    return FanyiPipe.transform(n)
  }
  public role = 1
  public form = new FormGroup({
    name: new FormControl('1234', [Validators.required, Validators.maxLength(12), Validators.minLength(2)]),
    email: new FormControl('zengpeilin@bnqkl.net', [Validators.required, Validators.pattern(emailReg)]),
  })
  public isSuperAdmin
  constructor(private api: Api, private snackBar: SnackBar, private router: Router, private appService: AppService,private loadingController:LoadingController) {
  }
  ionViewWillEnter() {
    if (this.appService.getUserInfo().role === 3) {
      this.isSuperAdmin = true
      this.role = 1
    } else if (this.appService.getUserInfo().role === 1) {
      this.isSuperAdmin = false
      this.role = 0
    } else {
      this.snackBar.error('account.noPermission')
      this.router.navigate(['nodes', 'account-manage'])
    }
  }
  async submit() {
    if (this.form.status === 'INVALID') return
    const loading = this.loadingController.create()
    ;(await loading).present()
    const value = this.form.value
    const res = await this.api.addUser(Object.assign({}, { role: this.role }, value))
    if (res.code === 0) {
      this.snackBar.success('addAccountSuccess')
      this.router.navigate(['nodes', 'account-manage'])
    } else {
      this.snackBar.error(`Res${res.code}`)
    }
    ;(await loading).dismiss()
  }
}
