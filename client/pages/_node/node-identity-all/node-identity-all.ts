import { Component, ViewChild } from '@angular/core'
import './node-identity-all.scss'
import { Api } from '@app/app.api'
import { AppService } from '@app/app.service'
import { SnackBar } from '@helpers/snackbar'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { LoadingController, ViewWillEnter, ViewWillLeave, NavController } from '@ionic/angular'
import { NodeService } from '@pages/_node/node.service'
import { Subscription } from 'rxjs'
import { NODE_LIST_TYPE } from '@helpers/constants'
import { Confirm } from '@helpers/confirm'

@Component({
  selector: 'node-identity-all',
  templateUrl: 'node-identity-all.html',
})
export class NodeIdentityAll implements ViewWillEnter, ViewWillLeave {
  @ViewChild('selectionList') selectionList
  nodeList
  step: 1 | 2 | 3 = 1 // 1： 选择； 2：填表； 3：请求结果
  selectedList: string[]
  result/* = {
    successCount: 1,
    failCount: 1,
    succInfo: [], //多半沒有,暫時無視
    failInfo: [{
      code: 'BFT_MOB_BUS_MODULES_SYSTEM_1841',
      hostname: '192.168.110.126',
      message: 'errorCode: 1841',
      uuid: '00:50:56:ab:5e:90_156_blockChain-systemInfo_1597228461336',
    }],
  }*/
  gensisBlockSignature = this.appService.getChainInfo().gensisBlockSignature
  nodeListSub: Subscription
  identityListAll = {}
  nodeListWithIdentity
  constructor(
    private api: Api,
    private nav: NavController,
    private appService: AppService,
    private snackBar: SnackBar,
    private nodeService: NodeService,
    private confirm: Confirm,
    private loadingController: LoadingController
  ) {
  }
  @asyncLoadingGenerator()
  async ionViewWillEnter() {
    this.nodeListSub = this.nodeService.nodeListObservable.subscribe(async nodeList => {
      this.nodeList = nodeList.filter(item => item.status === NODE_LIST_TYPE.OPEN)
      if (this.nodeList && this.nodeList.length > 0) {
        if (!this.nodeList.every(node => !!this.identityListAll[node.hostname])) {
          await this.getIdentitySecret()
        }
      }
      // 找出有身份的
      console.log(this.nodeList)
      this.nodeListWithIdentity = []
      this.nodeList.forEach(node => {
        const identityList = this.identityListAll[node.hostname] || []
        const addressList = (node.addressList || []).map(item => item.address)
        if (identityList.length === 0) return
        const identityListNoBind = identityList.filter(item => !addressList.includes(item.address))
        if (identityListNoBind.length > 0) {
          this.nodeListWithIdentity.push(Object.assign({}, node, { identityList: identityListNoBind }))
        }
        console.log(this.nodeListWithIdentity)
        this.nodeListWithIdentity.sort(item => {
          if (item.identityList.length > 0) return -1
          return 1
        })
      })
    })
  }
  @asyncLoadingGenerator()
  async getIdentitySecret() {
    const res = await this.api.getIdentitySecret({ gensisBlockSignature: this.gensisBlockSignature, hostnames: this.nodeList.map(item => item.hostname) })
    console.log(this.identityListAll)
    if (res.code === 0) {
      this.identityListAll = res.data
    } else {
      this.snackBar.error(`r_${res.code}`)
      this.nav.back()
    }
  }
  ionViewWillLeave() {
    if (this.nodeListSub) this.nodeListSub.unsubscribe()
  }
  get selectAll() {
    try {
      if (this.selectionList.selectedOptions.selected.length === this.nodeList.length && this.nodeList.length !== 0) {
        return 'checked'
      }
    } catch (e) {
      return 'unchecked'
    }
    return 'unchecked'
  }
  setSelectAll() {
    if (this.selectionList.selectedOptions.selected.length === this.nodeList.length) {
      this.selectionList.deselectAll()
    } else {
      this.selectionList.selectAll()
    }
  }
  @asyncLoadingGenerator()
  async confirmSelect() {
    this.selectedList = this.selectionList.selectedOptions.selected.map(item => item.value)
    const res = await this.api.batchBindNodeIdentity({ gensisBlockSignature: this.appService.getChainInfo().gensisBlockSignature, hostnames: this.selectedList })
    if (res.code === 0) {
      this.result = res.data
      this.result.successNodeList = {}
      this.result.failNodeList = {}
      this.nodeListWithIdentity.forEach(item => {
        this.result.successNodeList[item.hostname] = []
        this.result.failNodeList[item.hostname] = []
      })
      res.data.successInfo.forEach(item => {
        this.result.successNodeList[item.hostname].push(item.data.address)
      })
      res.data.failInfo.forEach(item => {
        this.result.failNodeList[item.hostname].push(item.data.address)
      })
      this.result.selectedList = this.selectedList
      debugger
      this.step = 2
      this.selectionList = []
      this.nodeService.updateNodeList()
    } else {
      this.snackBar.error(`r_${res.code}`)
    }
  }
  // showFail() {
  //   if (this.result.failCount > 0) this.step = 3
  // }
  back() {
    if (this.step === 3) {
      this.step = 2
    } else {
      this.nav.navigateBack(['node', 'list'])
    }
  }
}
