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
@Component({
  selector: 'node-identity',
  templateUrl: 'node-identity.html',
})
export class NodeIdentity implements ViewWillEnter, ViewWillLeave {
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
  boundedIdentityList = []
  unboundedIdentityList = []
  id
  nodeListSub
  result
  node: NodeDetail
  chainInfo = this.appService.getChainInfo()
  userInfo = this.appService.getUserInfo()
  viewMode: 'bounded' | 'unbounded' = 'bounded'

  @asyncLoadingGenerator()
  async ionViewWillEnter() {
    this.id = this.route.snapshot.paramMap.get('id')
    this.nodeListSub = this.nodeService.nodeListObservable.subscribe(async nodeList => {
      this.node = nodeList.find(item => item._id === this.id)
      if (this.node && this.node.addressList) {
        this.boundedIdentityList = this.node.addressList.map(x => {
          return { ...x, checked: false }
        })
      }
      await this.reloadNodeIdentity()
    })
  }
  get isMyNode() {
    if (!this.node || !this.userInfo) {
      return false
    }
    if (this.appService.userIsSuperAdmin) {
      return true
    }
    const { creator } = this.node
    const { uid } = this.userInfo
    return uid === creator
  }
  get list() {
    return this.viewMode === 'bounded' ? this.boundedIdentityList : this.unboundedIdentityList
  }
 
  ionViewWillLeave() {
    if (this.nodeListSub) {
      this.nodeListSub.unsubscribe()
    }
  }
  handleIdentityClick(item) {
    this.nav.navigateForward(['node', 'identity-detail', `${this.node.hostname}:${this.node.port}`, item.address, this.node.creator])
  }
  @asyncLoadingGenerator()
  async reloadNodeIdentity() {
    const res = await this.api.getNodeIdentity({ hostname: this.node.hostname, gensisBlockSignature: this.chainInfo.gensisBlockSignature })
    if (res.code === 0) {
      this.unboundedIdentityList = []
      res.data.forEach(item => {
        if (!this.boundedIdentityList.some(x => x.address === item.address)) {
          this.unboundedIdentityList.push({ ...item, checked: false })
        }
      })
    }
  }
}
