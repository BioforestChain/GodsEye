import { Component, ViewChild } from '@angular/core'
import './server-account-chain-bind.scss'
import { Api } from '@app/app.api'
import { ActivatedRoute } from '@angular/router'
import { SnackBar } from '@helpers/snackbar'
import { ViewWillEnter, LoadingController, NavController } from '@ionic/angular'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { AppService } from '@app/app.service'
import { MatSelectionList } from '@angular/material/list'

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
  @ViewChild('sel') sel: MatSelectionList
  chainList = []
  email
  userInfo
  selectedMagic
  handleSelectionChange(e) {
    const x = this.chainList.find(x => x.gensisBlockSignature === e.option.value)
    x.checked = e.option.selected
  }
  async ionViewWillEnter() {
    this.email = this.route.snapshot.paramMap.get('email')
    await this.reloadUserDetail()
    await this.reloadChainList()
  }
  @asyncLoadingGenerator()
  async reloadChainList() {
    const res = await this.api.getChainList({ limit: 50, offset: 0 })
    //const filter = this.appService.userIsSuperAdmin ? x => !x.manager : x => x
    const chainList = res.data.infos.map(x => ({ ...x, checked: false }))
    this.userInfo.bindingGensisBlockSignatures.forEach(m => {
      const obj = chainList.find(x => x.gensisBlockSignature === m)
      if (obj) {
        obj.checked = true
      }
    })
    this.chainList = chainList
  }
  @asyncLoadingGenerator()
  async reloadUserDetail() {
    const res = await this.api.getUser({ email: this.email })
    if (res.code === 0) {
      this.userInfo = res.data
    } else {
      this.snackBar.error(`r_${res.code}`)
      this.nav.navigateBack(['server', 'account-manage'])
    }
  }
  @asyncLoadingGenerator()
  async handleBind() {
    const gensisBlockSignatures = this.chainList.filter(x => x.checked).map(x => x.gensisBlockSignature)
    const { email } = this
    const bindData = {}
    bindData[email] = gensisBlockSignatures
    const res = await this.api.batchBindChain({ bindData })
    if (res.code === 0) {
      this.snackBar.success('操作成功')
      this.nav.navigateBack(['server', 'account-detail', this.email])
    } else {
      this.snackBar.error(`r_${res.code}`)
    }
  }
}
