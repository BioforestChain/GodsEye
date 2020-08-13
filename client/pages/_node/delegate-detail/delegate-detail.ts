import { Component, ViewChild, Input } from '@angular/core'
import './delegate-detail.scss'
import { Api } from '@app/app.api'
import { ActivatedRoute, Router } from '@angular/router'
import { SnackBar } from '@helpers/snackbar'
import { AppService } from '@app/app.service'
import { ServerService } from '@app/server.service'
import { LoadingController, ViewWillEnter } from '@ionic/angular'
import { Confirm } from '@helpers/confirm'
import { asyncLoadingGenerator } from '@helpers/decorators'
import moment from 'moment'

@Component({
  selector: 'delegate-detail',
  templateUrl: 'delegate-detail.html',
})
export class DelegateDetail implements ViewWillEnter {
  constructor(
    private api: Api,
    private route: ActivatedRoute,
    private router: Router,
    private snackBar: SnackBar,
    private confirm: Confirm,
    private appService: AppService,
    private serverService: ServerService,
    private loadingController: LoadingController
  ) {}
  delegate = {
    income: 86,
    balance: 321746545987,
    currentHeight: 354,
    blockCount: 325874,
    name: '张三',
    joinTime: '2020.06.20',
    address: 'xxxxxx',
  }
  node={
    name: '',
    hostname: '',
  }
  async ionViewWillEnter() {
    const delegateInfo = this.appService.getDelegateInfo()
    const nodeInfo = this.appService.getNodeInfo()
    this.node.name=nodeInfo.name
    this.node.hostname=nodeInfo.hostname
    this.delegate.address = delegateInfo.address
    this.delegate.joinTime = moment(delegateInfo.createTime).format('YYYY-MM-DD')
  }
  chainInfo = this.appService.getChainInfo()

  get balance() {
    if (!this.delegate) {
      return 0
    }
    const b = this.delegate.balance.toString()
    const seg = []
    for (let i = b.length; i > 0; i -= 3) {
      seg.push(b.substr(i - 3 > 0 ? i - 3 : 0, i > 3 ? 3 : i))
    }
    return seg.reverse().join(',')
  }
 
  @asyncLoadingGenerator()
  async doDelete() {
    const { magic } = this.chainInfo
    const { hostname } = this.node
    const { address } = this.delegate
    const res = await this.api.deleteNodeIdentity({
      hostname,
      magic,
      address,
    })
    if (res.code === 0) {
      this.snackBar.success('删除成功')
    } else {
      this.snackBar.error(`r_${res.code}`)
    }
  }
  handleDeleteDelegate() {
    const d = this.confirm.open({
      type: 'regular',
      btn1: '取消',
      btn2: '确定',
      title: '解绑受托人',
      content: '确定解绑受托人',
    })
    d.afterClosed().subscribe(x => {
      if (x) {
        this.doDelete()
      }
    })
  }
}
