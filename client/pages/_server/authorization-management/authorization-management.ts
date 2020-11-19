import { Component, OnInit, ViewChild } from '@angular/core'
import { Api, ApiAuthorizationRecord, AuthorizationStatus } from '@app/app.api'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { SnackBar } from '@helpers/snackbar'
import { LoadingController, NavController, ViewWillEnter } from '@ionic/angular'

import './authorization-management.scss'

@Component({
  selector: 'authorization-management',
  templateUrl: 'authorization-management.html',
})
export class AuthorizationManagement implements ViewWillEnter {
  authorizationRecords: ApiAuthorizationRecord[] = []
  constructor(private nav: NavController, private snackBar: SnackBar, private api: Api, private loadingController: LoadingController) {}
  isAuthorizationRecordSuccess(r: ApiAuthorizationRecord) {
    return r.status === AuthorizationStatus.Success
  }
  @asyncLoadingGenerator()
  async ionViewWillEnter() {
    const res = await this.api.getAuthorizationRecords()
    if (res.code !== 0) {
      this.snackBar.error(`r_${res.code}`)
      return
    }
    this.authorizationRecords = res.data
  }
  gotoKeySettings() {
    this.nav.navigateForward(['server', 'authorization-key-setting'])
  }
}
