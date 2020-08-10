import { Component, ViewChild, Input } from '@angular/core'
import './node-detail.scss'
import { ViewWillEnter } from '@ionic/angular'
import { Api } from '@app/app.api'
import { ActivatedRoute, Router } from '@angular/router'
import { SnackBar } from '@helpers/snackbar'
import { Location } from '@angular/common'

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
  constructor(private api: Api, private route: ActivatedRoute, private router: Router, private location: Location, private snackBar: SnackBar) {}
  async ionViewWillEnter() {
    this.route.queryParams.subscribe(params => {
      const { hostname, magic } = params
      if (!hostname || !magic) {
        console.warn(`param hostname and magic are required`)
        this.location.back()
      }
      this.hostname = params.hostname
      this.magic = params.magic
    })
    const { hostname, magic } = this
    const res = await this.api.getNodeIdentity({ hostname, magic }) as ApiResponse
    this.node.delegates=res.bindingAccounts;
    this.node.unboundDelegates=res.unboundAccounts;
    
  }
  get delayStatus() {
    if (this.node.delay < 55) {
      return 'low'
    } else {
      return 'high'
    }
  }
  hostname: ''
  magic: ''
  node:any = {
    serverName:'asdlfj',
    ip: '11.11.11.11',
    port: 2154,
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
    unboundDelegates:[
      { name: '张三', address: 'a3ser4q63wr54a64d5f6asd4f6' },
      { name: '李四', address: 'aw523445wq4rfs35df4aea2se7r' },
    ]
  }
  handleDelegateClick(s:AccountInfo){
    this.router.navigateByUrl(`/node/delegate-detail?address=${s.address}`)
  }
}
