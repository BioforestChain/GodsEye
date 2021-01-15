import { Component, ViewChild } from '@angular/core'
import { FormControl, FormGroup, FormGroupDirective, Validators } from '@angular/forms'
import { ActivatedRoute } from '@angular/router'
import { Api } from '@app/app.api'
import { cryptoSha256, getAddressFromSecret, passwordReg } from '@helpers/utils'
import { SnackBar } from '@helpers/snackbar'
import { LoadingController, NavController } from '@ionic/angular'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { mapp2pProtocolHelper } from '@helpers/mapp2p-protocol'
import './login-reset.scss'
import { AppService, UserInfo } from '@app/app.service'
import { USER_ROLE, USER_STATUS } from '@helpers/constants'

@Component({
  selector: 'login-reset',
  templateUrl: 'login-reset.html',
})
export class LoginReset {
  @ViewChild(FormGroupDirective) formDirective
  public form = new FormGroup({
    newPassword: new FormControl(
      '',
      [Validators.required, Validators.pattern(passwordReg)],
      [
        control => {
          this.form.controls['newPassword2'].updateValueAndValidity()
          if (this.form.controls['oldPassword'] && this.form.controls['oldPassword'].value === control.value) {
            return Promise.resolve({ same: true })
          }
          return Promise.resolve(null)
        },
      ]
    ),
    newPassword2: new FormControl('', [Validators.required], control => {
      if (control.value !== this.form.controls['newPassword'].value) {
        return Promise.resolve({ same: true })
      }
      return Promise.resolve(null)
    }),
  })
  public isShowPassword = false
  public isShowPasswordConfirm = false
  public isShowPasswordOld = false
  public email
  private userInfo: UserInfo
  loading = false
  constructor(
    private api: Api,
    private nav: NavController,
    private route: ActivatedRoute,
    private snackBar: SnackBar,
    private appService: AppService,
    private loadingController: LoadingController
  ) {
    this.email = this.route.snapshot.paramMap.get('email')
    if (this.email === 'null') {
      // 修改密码说明已经登录了，可以拿到userInfo
      this.userInfo = this.appService.getUserInfo()
      this.form.addControl(
        'oldPassword',
        new FormControl(
          '',
          [Validators.required],
          [
            control => {
              this.form.controls['newPassword'].updateValueAndValidity()
              return Promise.resolve(null)
            },
          ]
        )
      )
    }
  }

  get needsReencryptIdentities() {
    if (this.email === 'null') {
      const info = this.userInfo
      if (info) {
        if (info.role !== USER_ROLE.Developer && info.status === USER_STATUS.NORMAL) {
          return true
        }
      }
    }
    return false
  }

  async submit() {
    if (this.form.status === 'INVALID') return
    this.loading = true
    if (this.email === 'null') { // 修改密码
      const { oldPassword, newPassword } = this.form.value
      const accounts = {}
      if (this.needsReencryptIdentities) {
        // 重新加密上帝之眼的所有身份
        const res = await this.api.getEncryptedSecrets()
        for (const item of res.data) {
          const secret = await mapp2pProtocolHelper.decrypt(oldPassword, item.encryptedSecret)
          const bind = item.address[0]
          const address = await getAddressFromSecret(secret, bind)
          if (address === item.address) {
            accounts[address] = {
              encryptedSecret: await mapp2pProtocolHelper.encrypt(newPassword, secret),
            }
            if (item.encryptedSecondSecret) {
              const secondSecret = await mapp2pProtocolHelper.decrypt(oldPassword, item.encryptedSecondSecret)
              accounts[address].encryptedSecondSecret = await mapp2pProtocolHelper.encrypt(newPassword, secondSecret)
            }
          }
        }
      }
      const res = await this.api.changePassword({ oldPassword: await cryptoSha256(oldPassword), newPassword: await cryptoSha256(newPassword), accounts })
      this.loading = false
      if (res.code === 0) {
        this.snackBar.success('l_passwordModifySuccess')
        this.nav.navigateBack(['server', 'login-account'], { replaceUrl: true})
      } else if (res.code===10103) {
        this.snackBar.error('a_oldPasswordError')
      } else {
        this.snackBar.error(`r_${res.code}`)
      }
    } else { // 重置密码
      const newPassword = await cryptoSha256(this.form.value.newPassword)
      const res = await this.api.resetPassword({ email: this.email, newPassword })
      this.loading = false
      if (res.code === 0) {
        this.snackBar.success('l_passwordResetSuccess')
        this.nav.navigateBack(['server', 'login-account'], { replaceUrl: true})
      } else {
        this.snackBar.error(`r_${res.code}`)
      }
    }
  }
}
