import { Component, Input } from '@angular/core'

import './chain-list-left.scss'
import { Api } from '@app/app.api'
import { SnackBar } from '@helpers/snackbar'
import { LoadingController, ModalController } from '@ionic/angular'
import { Confirm } from '@helpers/confirm'
import { AppService } from '@app/app.service'
import { NavController } from '@ionic/angular'

@Component({
  selector: 'chain-list-left',
  templateUrl: 'chain-list-left.html',
})
export class ChainListLeft {
  public list: { gensisBlockSignature: string; chainName: string; magic: string; createdAt: string; bnid: string; manager?: { email: string; name: string } }[]
  @Input() serverInfo = this.appService.getServerInfo()
  userInfo = this.appService.getUserInfo()
  @Input() hasAuthorizationKey = true

  constructor(
    private api: Api,
    public appService: AppService,
    private snackBar: SnackBar,
    private loadingController: LoadingController,
    private confirm: Confirm,
    private modal: ModalController,
    private nav: NavController
  ) {}

  getStatIconSuffix(s: any) {
    if (s.status === 'on') {
      return '_nor'
    } else if (s.status === 'off') {
      return '_dis'
    }
    return ''
  }

  async gotoAccountManagement() {
    this.nav.navigateForward(`/server/account-manage`)
  }

  logout() {
    const sub = this.confirm
      .open({
        type: 'regular',
        title: 'logoutServer',
        content: 'logoutServerConfirm',
        btn1: 'cancel',
        btn2: 'confirm',
      })
      .afterClosed()
      .subscribe(async res => {
        sub.unsubscribe()
        if (res) {
          this.api.logout()
          this.nav.navigateBack(['server'])
        }
      })
  }
  close() {
    this.modal.dismiss()
  }
}
