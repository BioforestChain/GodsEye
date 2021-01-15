import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { Api } from '@app/app.api'
import { SnackBar } from '@helpers/snackbar'
import { AppService } from '@app/app.service'
import { LoadingController, ModalController, NavController } from '@ionic/angular'
import { AnimationDuration } from '@helpers/constants'
import { NodeService } from '@pages/_node/node.service'
import { Confirm } from '@helpers/confirm'
import { NodeListModalIdentityDisassociate } from '../node-list-modal-identity-disassociate/node-list-modal-identity-disassociate'
import { NodeListModalIdentityDelete } from '../node-list-modal-identity-delete/node-list-modal-identity-delete'
import { ResultPage } from '@components/result-page/result-page'

@Component({
  selector: 'node-list-identity',
  templateUrl: 'node-list-identity.html',
})
export class NodeListIdentity implements OnInit, OnDestroy {
  @ViewChild('bindIdentityResult') bindIdentityResult
  @ViewChild('fixedViewDis') fixedViewDis
  @ViewChild('fixedView') fixedView
  animationDuration = AnimationDuration
  chainInfo = this.appService.getChainInfo()
  userInfo = this.appService.getUserInfo()
  listActive: 0 | 1 | 2 = 0
  disassociateList
  bindList = []
  // unbindList = []
  associateList = []
  nodeList = []
  nodeListWithIdentity = []
  nodeListSub
  bindIdentityResultModal
  deleteIdentityModal
  disassociateIdentityModal
  loading = false
  constructor(
    private api: Api,
    private snackBar: SnackBar,
    private modal: ModalController,
    private nav: NavController,
    private confirm: Confirm,
    private appService: AppService,
    private nodeService: NodeService,
    private loadingController: LoadingController
  ) {}
  ngOnInit() {
    this.nodeListSub = this.nodeService.nodeListObservable.subscribe(nodeList => {
      this.nodeList = nodeList
      this.getBindAndUnbindList()
    })
  }
  ngOnDestroy() {
    // if (this.bindIdentityResultModal) this.bindIdentityResultModal.dismiss()
    if (this.deleteIdentityModal) this.deleteIdentityModal.dismiss()
    if (this.disassociateIdentityModal) this.disassociateIdentityModal.dismiss()
  }
  async reload() {
    this.loading = true
    console.log(111)
    const res = await this.api.getNodeIdentityList({ gensisBlockSignature: this.chainInfo.gensisBlockSignature })
    this.disassociateList = res.data.filter(item => !item.nodeId && item.creator === this.userInfo.uid)
    this.associateList = res.data.filter(item => item.nodeId && item.creator === this.userInfo.uid)
    this.getBindAndUnbindList()
    this.loading = false
  }
  getBindAndUnbindList() {
    this.bindList = []
    // this.unbindList = []
    this.nodeListWithIdentity = []
    this.associateList.forEach(item => {
      const node = this.nodeList.find(node => node._id === item.nodeId)
      if (node) {
        if (!this.nodeListWithIdentity.includes(node)) this.nodeListWithIdentity.push(node)
        item.hostname = node.hostname
        item.port = node.port
        // 如果能在节点里面的受托人找到当前身份，说明是绑定的，否则是已关联未绑定
        if (node.addressList) {
          const identity = node.addressList.find(item2 => item2.address === item.address)
          if (identity) {
            item.username = identity.username
            this.bindList.push(item)
          } else {
            // this.unbindList.push(item)
          }
        } else {
          // this.unbindList.push(item)
        }
      } else {
        // 节点不存在，业务上不存在
        // this.unbindList.push(item)
      }
    })
  }

  bindIdentity() {
    const sub = this.confirm.open({
      type: 'regular',
      btn1: '取消',
      btn2: '确定',
      title: '绑定节点',
      content: '将所有已关联的身份都进行绑定？',
    }).afterClosed().subscribe(res => {
      sub.unsubscribe()
      if (res) {
        this.toBindIdentity()
      }
    })
  }
  result
  
  async toBindIdentity() {
    this.loading = true
    const nodeIds = this.nodeListWithIdentity.map(item => item._id)
    const res = await this.api.batchBindNodeIdentity({ gensisBlockSignature: this.appService.getChainInfo().gensisBlockSignature, nodeIds })
    this.loading = false
    if (res.code === 0) {
      this.result = res.data
      this.result.successNodeList = {}
      this.result.failNodeList = {}
      this.nodeListWithIdentity.forEach(item => {
        this.result.successNodeList[item.hostname + ':' + item.port] = []
        this.result.failNodeList[item.hostname + ':' + item.port] = []
      })
      res.data.successInfo.forEach(item => {
        this.result.successNodeList[item.hostname + ':' + item.port].push(item.data.address)
      })
      res.data.failInfo.forEach(item => {
        this.result.failNodeList[item.hostname + ':' + item.port].push(item.data.address)
      })
      this.result.selectedList = this.nodeListWithIdentity.map(item => item.hostname + ':' + item.port)
      // 展示结果
      this.showBindIdentityResult()
      // 刷新节点和身份哦
      this.reload()
      this.nodeService.updateNodeList()
    } else {
      this.snackBar.error(`r_${res.code}`)
    }
  }
  async showBindIdentityResult() {
    this.bindIdentityResultModal = await this.modal.create({
      component: ResultPage,
      componentProps: { result: this.result },
    })
    await this.bindIdentityResultModal.present()
  }
  async deleteIdentity(/*listType: 'disassociateList' | 'unbindList'*/) {
    this.deleteIdentityModal = await this.modal.create({
      component: NodeListModalIdentityDelete,
      componentProps: { identityList: this.disassociateList || [] },
    })
    await this.deleteIdentityModal.present()
    const res = await this.deleteIdentityModal.onWillDismiss()
    if (res) this.reload()
  }
  async disassociateIdentity() {
    this.disassociateIdentityModal = await this.modal.create({
      component: NodeListModalIdentityDisassociate,
      componentProps: { identityList: this.associateList || [] },
    })
    await this.disassociateIdentityModal.present()
    const res = await this.disassociateIdentityModal.onWillDismiss()
    if (res) this.reload()
  }
  toIdentityDetail(identity) {
    this.nav.navigateForward(['node', 'identity-detail', identity.nodeId, identity.address])
  }
}
