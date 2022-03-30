import { Component, OnInit, ViewChild } from '@angular/core'

import './server-account-add.scss'
import { Api } from '@app/app.api'
import { SnackBar } from '@helpers/snackbar'
import { FormControl, FormGroup, FormGroupDirective, Validators } from '@angular/forms'
import { FanyiPipe } from '@pipes/fanyi/fanyi'
import { AppService } from '@app/app.service'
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
  roles = [
    { label: '管理员', value: USER_ROLE.ChainAdmin },
    { label: '开发者', value: USER_ROLE.Developer },
    { label: '运维', value: USER_ROLE.OM },
  ]
  public form = new FormGroup({
    name: new FormControl('', [Validators.required, Validators.maxLength(12), Validators.minLength(2)]),
    email: new FormControl('', [Validators.required, Validators.email]),
    role: new FormControl(USER_ROLE.ChainAdmin, [Validators.required]),
  })
  newAccountRole
  loading = false
  constructor(
    private api: Api,
    private snackBar: SnackBar,
    private nav: NavController,
    private appService: AppService,
    private confirm: Confirm,
    private loadingController: LoadingController
  ) {}
  get canAssociateChain() {
    if (this.newAccountRole === USER_ROLE.ChainAdmin || this.newAccountRole===USER_ROLE.OM) {
      return true
    }
    return false
  }
  ionViewWillEnter() {
    if (this.appService.userIsSuperAdmin) {
    } else if (this.appService.userIsChainAdmin || this.appService.userIsOM) {
      this.roles = [{ label: '开发者', value: USER_ROLE.Developer }]
      this.form.controls['role'].setValue(USER_ROLE.Developer)
    } else {
      this.snackBar.error('a_noPermission')
      this.nav.back()
    }
  }
  async submit() {
    if (this.form.status === 'INVALID') return
    this.loading = true
    const value = this.form.value
    this.newAccountRole = value.role
    let res = null;
    try {
     res = await this.api.addUser(value)
    } catch (e) {
      this.loading = false;
    }
    this.loading = false
    if (res.code === 0) {
      if (this.canAssociateChain) {
        const d = this.confirm.open({
          type: 'regular',
          btn2: '绑定链',
          title: '新增成功',
          showClose: true,
          content: '您现在可以进行对链的关联',
        }).afterClosed().subscribe((x) => {
          d.unsubscribe()
          if (x) {
            this.nav.navigateForward(['server', 'account-chain-bind', value.email, 'add'], { replaceUrl: true})
          } else {
            this.nav.back()
          }
        })
      } else {
        this.snackBar.success('新增成功')
        this.nav.back()
      }
    } else {
      let msg = `r_${res.code}`
      if (res.code === 10115) {
        msg = '账号名称已存在'
      }
      this.snackBar.error(msg)
    }
  }
}
