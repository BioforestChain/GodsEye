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
  _selectMode = false
  nodeListSub
  result
  node:NodeDetail
  step: 1 | 2 | 3 = 1
  chainInfo = this.appService.getChainInfo()
  userInfo = this.appService.getUserInfo()
  viewMode: 'bounded' | 'unbounded' = 'bounded'

  get selectMode() {
    return this._selectMode && this.viewMode === 'unbounded'
  }
  set selectMode(v: boolean) {
    this._selectMode = v
  }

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
    const addresses = this.list.filter(x => x.checked).map(x => x.address)
    const res = await this.api.batchDeleteNodeIdentity({ hostname: this.node.hostname, gensisBlockSignature: this.chainInfo.gensisBlockSignature, addresses })
    if (res.code === 0) {
      this.snackBar.success('批量删除成功')
      await this.nodeService.updateNodeList()
      this.toggleBatchDelete()
    } else {
      this.snackBar.error(`r_${res.code}`)
    }
  }
  gotoIdentityAdd() {
    if (this.node.hasAuth === true) {
      this.nav.navigateForward(['node', 'identity-add', `${this.id}`])
    } else {
      const d = this.confirm
        .open({
          type: 'regular',
          btn2: '确定',
          content: '当前节点密码丢失，请前往校验密码后再添加',
        })
        .afterClosed()
        .subscribe(x => {
          d.unsubscribe()
        })
    }
  }
  ionViewWillLeave() {
    if (this.nodeListSub) {
      this.nodeListSub.unsubscribe()
    }
  }
  handleIdentityClick(item) {
    if (!this.selectMode && this.viewMode === 'bounded') {
      this.nav.navigateForward(['node', 'identity-detail', `${this.node.hostname}:${this.node.port}`, item.address, this.node.creator])
    } else {
      item.checked = !item.checked
    }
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
    const res = await this.api.batchBindNodeIdentity({ gensisBlockSignature: this.appService.getChainInfo().gensisBlockSignature, hostnames: [this.node.hostname] })
    if (res.code === 0) {
      this.result = res.data
      this.step = 2
      this.nodeService.updateNodeList()
    } else {
      this.snackBar.error(`r_${res.code}`)
    }
  }
}
