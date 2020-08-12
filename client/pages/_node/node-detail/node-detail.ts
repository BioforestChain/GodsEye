import { Component, ViewChild, Input } from '@angular/core'
import './node-detail.scss'
import { ViewWillEnter, LoadingController } from '@ionic/angular'
import { Api } from '@app/app.api'
import { ActivatedRoute, Router } from '@angular/router'
import { SnackBar } from '@helpers/snackbar'
import { Location } from '@angular/common'
import { AppService } from '@app/app.service'
import { ServerService } from '@app/server.service'
import { asyncLoadingGenerator } from '@helpers/decorators'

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
export class NodeDetail implements ViewWillEnter {
  constructor(
    private api: Api,
    private route: ActivatedRoute,
    private router: Router,
    private location: Location,
    private snackBar: SnackBar,
    private appService: AppService,
    private serverService: ServerService,
    private loadingController:LoadingController,
  ) {}
  chainInfo = this.appService.getChainInfo()
  hostname = ''
  @asyncLoadingGenerator()
  async ionViewWillEnter() {
    const s=await this.serverService.getCurrentServer()
    this.hostname=this.serverService.getServerHost(s)
    const { hostname } = this
    const magic = this.chainInfo.magic
    const res = (await this.api.getNodeIdentity({ hostname, magic })) as ApiResponse
    this.node.delegates = res.bindingAccounts
    this.node.unboundDelegates = res.unboundAccounts
  }
  handleShutdownNode(){
    this.router.navigate(['node','shutdown',this.hostname])
  }
  handleChangePassword(){
    this.router.navigate(['node','change-password',this.hostname])
  }
  get delayStatus() {
    if (this.node.delay < 55) {
      return 'low'
    } else {
      return 'high'
    }
  }
  node: any = {
    name: 'asdlfj',
    hostname: '11.11.11.11:2154',
    income: 86.012457,
    delay: 55,
    height: 325874,
    version: 'V1.0.0',
    createTime: '2020.06.20',
    updateTime: '2020.06.21',
    delegates: [
      { name: '张三', address: 'a3ser4q63wr54a64d5f6asd4f6' },
      { name: '李四', address: 'aw523445wq4rfs35df4aea2se7r' },
    ],
    unboundDelegates: [
      { name: '张三', address: 'a3ser4q63wr54a64d5f6asd4f6' },
      { name: '李四', address: 'aw523445wq4rfs35df4aea2se7r' },
    ],
  }
  handleDelegateClick(s: AccountInfo) {
    this.router.navigate(['node', 'delegate-detail'])
  }
}
