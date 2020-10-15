import { Component, ViewChild } from '@angular/core'
import './node-identity.scss'
import { ViewWillEnter, ViewWillLeave, LoadingController, NavController } from '@ionic/angular'
import { ActivatedRoute } from '@angular/router'
import { AppService } from '@app/app.service'
import { Api } from '@app/app.api'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { NodeService } from '../node.service'
import { SnackBar } from '@helpers/snackbar'
import { MatCheckbox } from '@angular/material/checkbox'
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
    private snackBar: SnackBar,
    private loadingController: LoadingController
  ) {}
  @ViewChild('checkAllRef') checkAllRef: MatCheckbox
  boundedIdentityList = []
  unboundedIdentityList = []
  host
  port = 0
  selectMode = false
  nodeListSub
  result
  step: 1 | 2 | 3 = 1
  chainInfo = this.appService.getChainInfo()
  viewMode: 'bounded' | 'unbounded' = 'bounded'
  @asyncLoadingGenerator()
  async ionViewWillEnter() {
    this.host = this.route.snapshot.paramMap.get('host')
    this.nodeListSub = this.nodeService.nodeListObservable.subscribe(async nodeList => {
      const node = nodeList.find(item => item.hostname === this.host)
      if (node && node.addressList) {
        this.boundedIdentityList = node.addressList.map(x => {
          return { ...x, checked: false }
        })
        this.port = node.port
      }
      await this.reloadNodeIdentity()
    })
  }
  get list() {
    return this.viewMode === 'bounded' ? this.boundedIdentityList : this.unboundedIdentityList
  }
  get selectedCount() {
    return this.list.filter(x => x.checked).length
  }
  get totalCount() {
    return this.list.length
  }
  selectAll() {
    this.list.forEach(v => {
      v.checked = true
    })
  }
  deSelectAll() {
    this.list.forEach(v => {
      v.checked = false
    })
  }
  handleCheckAllChange(checked: boolean) {
    if (checked) {
      this.selectAll()
    } else {
      this.deSelectAll()
    }
  }
  toggleBatchDelete() {
    this.selectMode = !this.selectMode
    if (!this.selectMode) {
      this.deSelectAll()
      this.checkAllRef.checked = false
    }
  }
  @asyncLoadingGenerator()
  async handleDeleteIdentities() {
    const addresses = this.list.filter(x => x.checked).map(x=>x.address)
    const res = await this.api.batchDeleteNodeIdentity({ hostname: this.host, magic: this.chainInfo.magic, addresses })
    if (res.code === 0) {
      this.snackBar.success('批量删除成功')
      await this.nodeService.updateNodeList()
      this.toggleBatchDelete()
    } else {
      this.snackBar.error(`r_${res.code}`)
    }
  }
  gotoIdentityAdd() {
    this.nav.navigateForward(['node', 'identity-add', `${this.host}:${this.port}`])
  }
  ionViewWillLeave() {
    if (this.nodeListSub) {
      this.nodeListSub.unsubscribe()
    }
  }
  handleIdentityClick(item) {
    if (!this.selectMode) {
      this.nav.navigateForward(['node', 'identity-detail', `${this.host}:${this.port}`, item.address])
    }
  }
  @asyncLoadingGenerator()
  async reloadNodeIdentity() {
    const res = await this.api.getNodeIdentity({ hostname: this.host, magic: this.chainInfo.magic })
    if (res.code === 0) {
      this.unboundedIdentityList = []
      res.data.forEach(item => {
        if (!this.boundedIdentityList.some(x => x.address === item.address)) {
          this.unboundedIdentityList.push({ ...item, checked: false })
        }
      })
    }
  }
  showFail() {
    if (this.result.failCount > 0) this.step = 3
  }
  get canSubmit() {
    return this.unboundedIdentityList.length > 0
  }
  handleRebindComplete() {
    this.step = 1
    this.reloadNodeIdentity()
  }
  @asyncLoadingGenerator()
  async handleSubmit() {
    const res = await this.api.batchBindNodeIdentity({ magic: this.appService.getChainInfo().magic, hostnames: [this.host] })
    if (res.code === 0) {
      this.result = res.data
      this.step = 2
      this.nodeService.updateNodeList()
    } else {
      this.snackBar.error(`r_${res.code}`)
    }
  }
}
