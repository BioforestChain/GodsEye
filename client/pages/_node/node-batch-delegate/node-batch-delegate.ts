import { Component, ViewChild } from '@angular/core'

import './node-batch-delegate.scss'
import { Api } from '@app/app.api'
import { SnackBar } from '@helpers/snackbar'
import { Router, ActivatedRoute } from '@angular/router'
import { AppService } from '@app/app.service'
import { LoadingController, ViewWillEnter,ViewWillLeave } from '@ionic/angular'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { ServerService } from '@app/server.service'
import { NodeService } from '../node.service'

interface SuccessResponseData {
  successCount: number
  failCount: number
  succInfo: any[] //多半沒有,暫時無視
  failInfo: {
    hostname: string
    message: string
    code?: string
    uuid?: string
  }[]
}
@Component({
  selector: 'node-batch-delegate',
  templateUrl: 'node-batch-delegate.html',
})
export class NodeBatchDelegate implements ViewWillEnter,ViewWillLeave {
  nodeList = []
  @ViewChild('selectionList') selectionList
  selectedList: string[]
  constructor(
    private api: Api,
    private snackBar: SnackBar,
    private route: ActivatedRoute,
    public router: Router,
    private appService: AppService,
    private serverService: ServerService,
    private nodeService: NodeService,
    private loadingController: LoadingController
  ) {}
  mode: 'add' | 'bind' = 'add'
  chainInfo = this.appService.getChainInfo()
  hostname = ''
  respData: SuccessResponseData
  nodeListSub
  get title() {
    if (!this.respData) {
      return this.mode === 'add' ? 'n_batchDelegateAdd' : 'n_batchDelegateBind'
    } else {
      return this.mode === 'add' ? 'n_addComplete' : 'n_bindComplete'
    }
  }
  @asyncLoadingGenerator()
  async ionViewWillEnter() {
    const m = this.route.snapshot.paramMap.get('mode')
    await this.nodeService.updateNodeList()
    this.nodeListSub = this.nodeService.nodeListObservable.subscribe(nodeList => {
      if (m === 'add') {
        this.mode = 'add'
        this.nodeList = nodeList.noIdentity
      } else if (m === 'bind') {
        this.mode = 'bind'
        this.nodeList = nodeList.noDelegate
      }
      // this.nodeList=[{ hostname: '192.168.0.1', port: 222, createdAt: 1, updatedAt: 1, delegates: ['111', '222', '333', '444', '555'], name: 'server1' }]
    })
  }
  ionViewWillLeave(){
    this.nodeListSub.unsubscribe()
  }
  getAddress(item) {
    if (item.delegates && item.delegates.length > 0) {
      return item.delegates[0]
    } else {
      return undefined
    }
  }
  handleBatchAddDelegate() {
    if (this.mode === 'add') {
      this.router.navigate(['node', 'add-secret'])
      return
    }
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
    const res = await this.api.batchBindNodeIdentity({
      hostnames: this.selectedList,
      magic: this.chainInfo.magic,
    })
    this.respData = res.data
  }
}
