import { Component, OnInit, ViewChild } from '@angular/core'

import './server-account-add.scss'
import { Api } from '@app/app.api'
import { SnackBar } from '@helpers/snackbar'
import { FormControl, FormGroup, FormGroupDirective, Validators } from '@angular/forms'
import { FanyiPipe } from '@pipes/fanyi/fanyi'
import { AppService } from '@app/app.service'
import { emailReg } from '@helpers/utils'
import { ViewWillEnter, LoadingController, NavController } from '@ionic/angular'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { env, USER_ROLE } from '@helpers/constants'
import { Confirm } from '@helpers/confirm'

@Component({
  selector: 'server-account-add',
  templateUrl: 'server-account-add.html',
})
export class ServerAccountAdd implements ViewWillEnter {
  @ViewChild(FormGroupDirective) formDirective
  get nameKey() {
    if(this.appService.userIsChainAdmin){
      return '节点管理员'
    }
    return FanyiPipe.transform('a_adminName')
  }
  public newAdminRole = USER_ROLE.ChainAdmin
  public form = new FormGroup({
    name: new FormControl(env === 'development' ? Math.floor(Math.random() * 1000000) : '', [Validators.required, Validators.maxLength(12), Validators.minLength(2)]),
    email: new FormControl(env === 'development' ? 'wenyuqiang@bnqkl.net' : '', [Validators.required, Validators.pattern(emailReg)]),
  })
  public isSuperAdmin
  constructor(
    private api: Api,
    private snackBar: SnackBar,
    private nav: NavController,
    private appService: AppService,
    private confirm: Confirm,
    private loadingController: LoadingController
  ) {}
  ionViewWillEnter() {
    if (this.appService.userIsSuperAdmin) {
      this.isSuperAdmin = true
      this.newAdminRole = USER_ROLE.ChainAdmin
    } else if (this.appService.userIsChainAdmin) {
      this.isSuperAdmin = false
      this.newAdminRole = USER_ROLE.NodeAdmin
    } else {
      this.snackBar.error('a_noPermission')
      this.nav.navigateBack(['server', 'account-manage'])
    }
  }
  @asyncLoadingGenerator()
  async submit() {
    if (this.form.status === 'INVALID') return

    const value = this.form.value
    const res = await this.api.addUser(Object.assign({}, { role: this.newAdminRole }, value))
    if (res.code === 0) {
      let msg = '新增节点管理员成功。您现在可单击<绑定节点管理员>按钮选择节点管理员与您一起管理节点。'
      let btnText = '绑定节点管理员'
      if (this.appService.userIsSuperAdmin) {
        msg = '您现在可以进行对链的关联'
        btnText = '绑定链'
      }
      const d = this.confirm.open({
        type: 'regular',
        btn2: btnText,
        title: '新增成功',
        showClose: true,
        content: msg,
      })
      d.afterClosed().subscribe(x => {
        if (x) {
          if (this.appService.userIsSuperAdmin) {
            this.nav.navigateForward(['server', 'account-chain-bind', value.email])
          } else if (this.appService.userIsChainAdmin) {
            console.log(`bind node -admin`)
            this.nav.navigateForward(['server', 'account-node-admin-bind'])
          }
        } else {
          this.nav.navigateBack(['server', 'account-manage'])
        }
      })
    } else {
      let msg = `r_${res.code}`
      if (res.code === 10115) {
        msg = FanyiPipe.transform('repeat#key#', { key: FanyiPipe.transform('a_adminName') })
      }
      this.snackBar.error(msg)
    }
  }
}
