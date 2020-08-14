import { Component, ViewChild, Input } from '@angular/core'
import './node-detail.scss'
import { ViewWillEnter, LoadingController, ViewWillLeave } from '@ionic/angular'
import { Api } from '@app/app.api'
import { ActivatedRoute, Router } from '@angular/router'
import { SnackBar } from '@helpers/snackbar'
import { Location } from '@angular/common'
import { AppService } from '@app/app.service'
import { ServerService } from '@app/server.service'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { Confirm } from '@helpers/confirm'
import moment from 'moment'

interface AccountInfo {
  address: string
  createdAt: string
  updatedAt: string
}
interface ApiResponse {
  bindingAccounts: AccountInfo[]
  unboundAccounts: AccountInfo[]
}
@Component({
  selector: 'node-detail',
  templateUrl: 'node-detail.html',
})
export class NodeDetail implements ViewWillEnter, ViewWillLeave {
  constructor(
    private api: Api,
    private route: ActivatedRoute,
    private router: Router,
    private location: Location,
    private snackBar: SnackBar,
    private confirm: Confirm,
    private appService: AppService,
    private serverService: ServerService,
    private loadingController: LoadingController
  ) {}
  ionViewWillLeave(): void {
    this.pageStatus = 'detail'
  }
  chainInfo = this.appService.getChainInfo()
  localNodeInfo = this.appService.getNodeInfo()
  hostname = ''
  action: 'bind' | 'close' = 'bind'

  async ionViewWillEnter() {
    this.chainInfo = this.appService.getChainInfo()
    this.localNodeInfo = this.appService.getNodeInfo()
    this.hostname = this.route.snapshot.paramMap.get('ip')
    this.node.createTime = moment(this.localNodeInfo.createdAt).format('YYYY-MM-DD')
    this.node.updateTime = moment(this.localNodeInfo.updatedAt).format('YYYY-MM-DD')
    this.node.name = this.localNodeInfo.name
    this.node.hostname = this.localNodeInfo.hostname
    this.reloadDelegates()
  }
  @asyncLoadingGenerator()
  async reloadDelegates() {
    try {
      const { hostname } = this
      const magic = this.chainInfo.magic
      const res = (await this.api.getNodeIdentity({ hostname, magic })).data as ApiResponse
      this.node.delegates = res.bindingAccounts
      this.node.unboundDelegates = res.unboundAccounts
    } catch (e) {
      this.location.back()
    }
  }
  showDetailPage() {
    this.pageStatus = 'detail'
    this.reloadDelegates()
  }

  @asyncLoadingGenerator()
  async doDeleteNode() {
    const res = await this.api.batchDeleteNode({
      hostnames: [this.hostname],
      magic: this.chainInfo.magic,
    })
    if (res.code === 0) {
      this.snackBar.success('删除成功')
    } else {
      this.snackBar.error(`r_${res.code}`)
    }
  }
  handleDeleteNode() {
    const d = this.confirm.open({
      type: 'regular',
      btn1: '取消',
      btn2: '确定',
      title: '删除节点',
      content: '确定删除节点',
    })
    d.afterClosed().subscribe(x => {
      if (x) {
        this.doDeleteNode()
      }
    })
  }

  @asyncLoadingGenerator()
  async doShutdownNode() {
    const res = await this.api.batchNodeClose({
      hostnames: [this.hostname],
      magic: this.chainInfo.magic,
    })
    this.result = res.data
    this.action = 'close'
    this.pageStatus = 'result'
  }
  handleShutdownNode() {
    const d = this.confirm.open({
      type: 'regular',
      btn1: '取消',
      btn2: '确定',
      title: '关闭节点',
      content: '确定关闭节点',
    })
    d.afterClosed().subscribe(x => {
      if (x) {
        this.doShutdownNode()
      }
    })
  }
  get delayStatus() {
    if (this.node.delay < 55) {
      return 'low'
    } else {
      return 'high'
    }
  }
  pageStatus: 'detail' | 'result' = 'detail'
  result: any
  node: any = {
    name: 'asdlfj',
    hostname: '11.11.11.11:2154',
    income: 86.012457,
    delay: 55,
    height: 325874,
    version: 'V1.0.0',
    createTime: '2020.06.20',
    updateTime: '2020.06.21',
    delegates: [],
    unboundDelegates: [],
  }
  @asyncLoadingGenerator()
  async handleBatchBind() {
    const res = await this.api.batchBindNodeIdentity({
      hostnames: [this.node.hostname],
      magic: this.chainInfo.magic,
    })
    this.result = res.data
    this.action = 'bind'
    this.pageStatus = 'result'
  }
  handleDelegateClick(s: AccountInfo) {
    this.appService.setDelegateInfo({
      address: s.address,
      createTime: s.createdAt,
    })
    this.router.navigate(['node', 'delegate-detail'])
  }
}
