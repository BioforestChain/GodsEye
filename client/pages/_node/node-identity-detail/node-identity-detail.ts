import { Component } from '@angular/core'
import './node-identity-detail.scss'
import { Api } from '@app/app.api'
import { ActivatedRoute, Router } from '@angular/router'
import { SnackBar } from '@helpers/snackbar'
import { AppService } from '@app/app.service'
import { LoadingController, ViewWillEnter } from '@ionic/angular'
import { Confirm } from '@helpers/confirm'
import { asyncLoadingGenerator } from '@helpers/decorators'
import moment from 'moment'
import { host } from '@helpers/constants'

@Component({
  selector: 'node-identity-detail',
  templateUrl: 'node-identity-detail.html',
})
export class NodeIdentityDetail implements ViewWillEnter {
  constructor(
    private api: Api,
    private route: ActivatedRoute,
    private router: Router,
    private snackBar: SnackBar,
    private confirm: Confirm,
    private appService: AppService,
    private loadingController: LoadingController
  ) {}
  host
  port
  address
  chainInfo = this.appService.getChainInfo()
  delegateDetail
  async ionViewWillEnter() {
    try {
      const hostname = this.route.snapshot.paramMap.get('host')
      this.host = hostname.split(':')[0]
      this.port = Number(hostname.split(':')[1])
      this.address = this.route.snapshot.paramMap.get('address')
      const res = await this.api.getSystemDelegateDetail({
        hostname: this.host,
        magic: this.chainInfo.magic,
        data: { address: this.address, verifyType: '001', verifyKey: '' },
        port: this.port
      })
      if (res.code === 0) {
        this.delegateDetail = res.data.data
      } else {
        this.snackBar.error(`r_${res.code}`)
      }
    } catch (e) {
      console.error(e)
      this.router.navigate(['node'])
    }
  }

  @asyncLoadingGenerator()
  async doDelete() {
    const res = await this.api.deleteNodeIdentity({
      hostname: this.host,
      magic: this.chainInfo.magic,
      address: this.address,
    })
    if (res.code === 0) {
      this.snackBar.success('删除成功')
      this.router.navigate(['node', 'detail', this.host])
    } else {
      this.snackBar.error(`r_${res.code}`)
    }
  }
  handleDeleteDelegate() {
    const sub = this.confirm.open({
      type: 'regular',
      btn1: '取消',
      btn2: '确定',
      title: '解绑受托人',
      content: '确定解绑受托人',
    }).afterClosed().subscribe(res => {
      if (res) this.doDelete()
    })
  }
}
