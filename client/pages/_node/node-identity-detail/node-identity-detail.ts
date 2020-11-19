import { Component } from '@angular/core'
import './node-identity-detail.scss'
import { Api } from '@app/app.api'
import { ActivatedRoute } from '@angular/router'
import { SnackBar } from '@helpers/snackbar'
import { AppService } from '@app/app.service'
import { LoadingController, ViewWillEnter, NavController } from '@ionic/angular'
import { Confirm } from '@helpers/confirm'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { NodeService, NodeDetail } from '../node.service'

@Component({
  selector: 'node-identity-detail',
  templateUrl: 'node-identity-detail.html',
})
export class NodeIdentityDetail implements ViewWillEnter {
  constructor(
    private api: Api,
    private route: ActivatedRoute,
    private nav: NavController,
    private snackBar: SnackBar,
    private confirm: Confirm,
    private appService: AppService,
    private nodeService: NodeService,
    private loadingController: LoadingController
  ) {}
  node: NodeDetail
  nodeListSub
  address
  // canDelete
  chainInfo = this.appService.getChainInfo()
  userInfo = this.appService.getUserInfo()
  delegateDetail
  async ionViewWillEnter() {
    const id = this.route.snapshot.paramMap.get('id')
    this.address = this.route.snapshot.paramMap.get('address')
    this.nodeListSub = this.nodeService.nodeListObservable.subscribe((nodeList) => {
      if (this.delegateDetail) return
      try {
        this.node = nodeList.find((item) => item._id === id)
        // 有nodeList，但是找不到nodeId => 一般不会出现
        if (nodeList && !this.node) {
          this.snackBar.error(`节点不存在`)
          this.nav.back()
        }
        // this.canDelete = this.userInfo.uid === this.node.creator
        this.getIdentityDetail()
      } catch (e) {
        console.error(e)
        this.nav.back()
      }
    })
  }
  @asyncLoadingGenerator()
  async getIdentityDetail() {
    const res = await this.api.getSystemDelegateDetail({
      hostname: this.node.hostname,
      gensisBlockSignature: this.chainInfo.gensisBlockSignature,
      data: { address: this.address, verifyType: '001', verifyKey: '' },
      port: this.node.port,
    })
    if (res.code === 0) {
      this.delegateDetail = res.data.data
    } else {
      this.snackBar.error(`r_${res.code}`)
    }
  }
  // @asyncLoadingGenerator()
  // async doDelete() {
  //   const res = await this.api.batchDeleteNodeIdentity({
  //     hostname: this.node.hostname,
  //     gensisBlockSignature: this.chainInfo.gensisBlockSignature,
  //     addresses: [this.address],
  //   })
  //   if (res.code === 0) {
  //     this.snackBar.success('删除成功')
  //     this.nav.back()
  //   } else {
  //     this.snackBar.error(`r_${res.code}`)
  //   }
  // }
  // handleDeleteDelegate() {
  //   const sub = this.confirm
  //     .open({
  //       type: 'regular',
  //       btn1: '取消',
  //       btn2: '确定',
  //       title: '删除身份',
  //       content: '确定删除身份',
  //     })
  //     .afterClosed()
  //     .subscribe((res) => {
  //       if (res) this.doDelete()
  //     })
  // }
}
