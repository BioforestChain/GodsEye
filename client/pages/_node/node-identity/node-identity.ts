import { Component, ViewChild } from '@angular/core'
import './node-identity.scss'
import { ViewWillEnter, ViewWillLeave, LoadingController, NavController } from '@ionic/angular'
import { ActivatedRoute } from '@angular/router'
import { AppService } from '@app/app.service'
import { Api } from '@app/app.api'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { NodeService, NodeDetail } from '../node.service'
import { SnackBar } from '@helpers/snackbar'
import { MatCheckbox } from '@angular/material/checkbox'
import { Confirm } from '@helpers/confirm'
import { AnimationDuration } from '@helpers/constants'

@Component({
  selector: 'node-identity',
  templateUrl: 'node-identity.html',
})
export class NodeIdentity implements ViewWillEnter, ViewWillLeave {
  animationDuration = AnimationDuration
  constructor(
    private route: ActivatedRoute,
    private appService: AppService,
    private api: Api,
    private nodeService: NodeService,
    public nav: NavController,
    private confirm: Confirm,
    private snackBar: SnackBar,
    private loadingController: LoadingController
  ) {}
  @ViewChild('checkAllRef') checkAllRef: MatCheckbox
  identityList
  boundedIdentityList = []
  unboundedIdentityList = []
  id
  nodeListSub
  result
  node: NodeDetail
  chainInfo = this.appService.getChainInfo()
  userInfo = this.appService.getUserInfo()
  viewMode: 'bounded' | 'unbounded' = 'bounded'
  loading = false
  get selectedIndex() {
    if (this.viewMode === 'unbounded') {
      return 1
    } else {
      return 0
    }
  }

  async ionViewWillEnter() {
    this.id = this.route.snapshot.paramMap.get('id')
    this.nodeListSub = this.nodeService.nodeListObservable.subscribe(async (nodeList) => {
      this.node = nodeList.find((item) => item._id === this.id)
      if (!this.identityList) {
        await this.getNodeIdentityList()
      }
      if (this.node && this.node.addressList) {
        this.boundedIdentityList = this.node.addressList
        this.unboundedIdentityList = this.identityList.filter(item => {
          return !this.node.addressList.find(item2 => item2.address === item.address )
        })
      } else {
        this.unboundedIdentityList = this.identityList
      }
    })
  }
  ionViewWillLeave() {
    if (this.nodeListSub) this.nodeListSub.unsubscribe()
  }
  
  async getNodeIdentityList() {
    this.loading = true
    const res = await this.api.getNodeIdentityList({ nodeIds: [this.node._id], gensisBlockSignature: this.chainInfo.gensisBlockSignature })
    this.loading =false
    if (res.code === 0) {
      this.identityList = res.data || []
    } else {
      this.snackBar.error(`r_${res.code}`)
      this.nav.back()
    }
  }
  handleIdentityClick(item) {
    this.nav.navigateForward(['node', 'identity-detail', this.node._id, item.address])
  }
}
