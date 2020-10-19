import { Component, ViewChild } from '@angular/core'

import './node-identity-rebind.scss'
import { Api } from '@app/app.api'
import { SnackBar } from '@helpers/snackbar'
import { ActivatedRoute } from '@angular/router'
import { AppService } from '@app/app.service'
import { LoadingController, NavController, ViewDidEnter, ViewWillEnter, ViewWillLeave } from '@ionic/angular'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { NodeService } from '../node.service'

@Component({
  selector: 'node-identity-rebind',
  templateUrl: 'node-identity-rebind.html',
})
export class NodeIdentityRebind implements ViewWillEnter, ViewWillLeave {
  @ViewChild('selectionList') selectionList
  @ViewChild('nodeInput') nodeInput

  chainInfo = this.appService.getChainInfo()
  nodeList
  result
  nodeListSub
  step: 1 | 2 | 3 = 1
  host: string
  node
  addressList: { address: string; username: string }[] = []
  noBindIdentityList = []
  constructor(
    private api: Api,
    private snackBar: SnackBar,
    private route: ActivatedRoute,
    public nav: NavController,
    private appService: AppService,
    private nodeService: NodeService,
    private loadingController: LoadingController,
  ) {
  }

  async ionViewWillEnter() {
    this.host = this.route.snapshot.paramMap.get('host')
    this.nodeListSub = this.nodeService.nodeListObservable.subscribe(nodeList => {
      this.node = nodeList.find(item => item.hostname === this.host)
      if (this.node && this.node.addressList) {
        this.addressList = this.node.addressList.map(item => item.address)
        this.getNodeIdentity()
      }
    })
  }
  ionViewWillLeave() {
    if (this.nodeListSub) this.nodeListSub.unsubscribe()
  }
  @asyncLoadingGenerator()
  async getNodeIdentity() {
    const res = await this.api.getNodeIdentity({ hostname: this.host, gensisBlockSignature: this.chainInfo.gensisBlockSignature })
    if (res.code === 0) {
      this.noBindIdentityList = []
      res.data.forEach(item => {
        if (!this.addressList.includes(item.address)) this.noBindIdentityList.push(item)
      })
    }
  }
  @asyncLoadingGenerator()
  async confirm() {
    const res = await this.api.batchBindNodeIdentity({ gensisBlockSignature: this.appService.getChainInfo().gensisBlockSignature, hostnames: [this.host] })
    if (res.code === 0) {
      this.result = res.data
      this.step = 2
      this.selectionList = []
      this.nodeService.updateNodeList()
    } else {
      this.snackBar.error(`r_${res.code}`)
    }
  }
  showFail() {
    if (this.result.failCount > 0) this.step = 3
  }
  back() {
    if (this.step === 3) {
      this.step = 2
    } else {
      this.nav.back()
    }
  }
}
