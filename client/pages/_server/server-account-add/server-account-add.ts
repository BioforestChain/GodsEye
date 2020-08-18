import { Component, OnInit, ViewChild } from '@angular/core'

import './server-account-add.scss'
import { Api } from '@app/app.api'
import { Router } from '@angular/router'
import { SnackBar } from '@helpers/snackbar'
import { FormControl, FormGroup, FormGroupDirective, Validators } from '@angular/forms'
import { FanyiPipe } from '@pipes/fanyi/fanyi'
import { AppService,UserRole } from '@app/app.service'
import { emailReg } from '@helpers/utils'
import { ViewWillEnter, LoadingController } from '@ionic/angular'
import { asyncLoadingGenerator } from '@helpers/decorators'

@Component({
  selector: 'server-account-add',
  templateUrl: 'server-account-add.html',
})
export class ServerAccountAdd implements ViewWillEnter {
  @ViewChild(FormGroupDirective) formDirective
  get nameKey() {
    return FanyiPipe.transform('a_adminName')
  }
  public newAdminRole = UserRole.ChainAdmin
  public form = new FormGroup({
    name: new FormControl('1234', [Validators.required, Validators.maxLength(12), Validators.minLength(2)]),
    email: new FormControl('wenyuqiang@bnqkl.net11', [Validators.required, Validators.pattern(emailReg)]),
  })
  public isSuperAdmin
  constructor(
    private api: Api,
    private snackBar: SnackBar,
    private router: Router,
    private appService: AppService,
    private loadingController: LoadingController
  ) {}
  ionViewWillEnter() {
    if (this.appService.userIsSuperAdmin) {
      this.isSuperAdmin = true
      this.newAdminRole = UserRole.ChainAdmin
    } else if (this.appService.userIsChainAdmin) {
      this.isSuperAdmin = false
      this.newAdminRole = UserRole.NodeAdmin
    } else {
      this.snackBar.error('a_noPermission')
      this.router.navigate(['server', 'account-manage'])
    }
  }
  @asyncLoadingGenerator()
  async submit() {
    if (this.form.status === 'INVALID') return

    const value = this.form.value
    const res = await this.api.addUser(Object.assign({}, { role: this.newAdminRole }, value))
    if (res.code === 0) {
      this.snackBar.success('addAccountSuccess')
      this.router.navigate(['server', 'account-manage'])
    } else {
      let msg = `r_${res.code}`
      if (res.code === 10115) {
        if (this.newAdminRole === UserRole.SuperAdmin) {
          msg = FanyiPipe.transform('repeat#key#', { key: FanyiPipe.transform('a_adminName') })
        } else if (this.newAdminRole === UserRole.ChainAdmin) {
          msg = FanyiPipe.transform('repeat#key#', { key: FanyiPipe.transform('a_normalUserName') })
        }
      }
      this.snackBar.error(msg)
    }
  }
}
