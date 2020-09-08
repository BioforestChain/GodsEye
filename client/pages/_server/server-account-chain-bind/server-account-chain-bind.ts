import { Component } from '@angular/core'
import './server-account-chain-bind.scss'
import { Api } from '@app/app.api'
import { ActivatedRoute } from '@angular/router'
import { SnackBar } from '@helpers/snackbar'
import { ViewWillEnter, LoadingController, NavController } from '@ionic/angular'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { AppService } from '@app/app.service'

@Component({
  selector: 'server-account-chain-bind',
  templateUrl: 'server-account-chain-bind.html',
})
export class ServerAccountChainBind implements ViewWillEnter {
  constructor(
    private api: Api,
    private snackBar: SnackBar,
    private nav: NavController,
    private route: ActivatedRoute,
    private appService: AppService,
    private loadingController: LoadingController
  ) {}
  chainList = []
  email
  selectedMagic
  get canSubmit() {
    return this.selectedMagic
  }
  ionViewWillEnter() {
    this.email = this.route.snapshot.paramMap.get('email')
    this.reloadChainList()
  }
  @asyncLoadingGenerator()
  async reloadChainList() {
    const res = await this.api.getChainList({ limit: 50, offset: 0 })
    const filter = this.appService.userIsSuperAdmin ? x => !x.manager : x => x
    this.chainList = res.data.infos.filter(filter)
  }
  @asyncLoadingGenerator()
  async handleBind() {
    const bindDatas = {}
    bindDatas[this.email] = this.selectedMagic
    const res = await this.api.batchBindChain({
      bindDatas,
    })
    if (res.code === 0) {
      this.snackBar.success('绑定成功')
      this.nav.navigateBack(['server', 'account-manage'])
    } else {
      this.snackBar.error(`r_${res.code}`)
    }
  }
}
