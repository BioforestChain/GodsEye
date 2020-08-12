import { Component, ViewChild } from '@angular/core'

import './node-batch-delegate.scss'
import { Api } from '@app/app.api'
import { SnackBar } from '@helpers/snackbar'
import { Router, ActivatedRoute } from '@angular/router'
import { AppService } from '@app/app.service'
import { LoadingController, ViewWillEnter } from '@ionic/angular'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { ServerService } from '@app/server.service'

interface SuccessResponseData {
  successCount: number
  failCount: number
  succInfo: any[] //多半沒有,暫時無視
  failInfo: {
    hostname: string
    message: string
    code?: string
    uuid?: string
  }
}
@Component({
  selector: 'node-batch-delegate',
  templateUrl: 'node-batch-delegate.html',
})
export class NodeBatchDelegate implements ViewWillEnter {
  nodeList = []
  constructor(
    private api: Api,
    private snackBar: SnackBar,
    private route: ActivatedRoute,
    private router: Router,
    private appService: AppService,
    private serverService: ServerService,
    private loadingController: LoadingController
  ) {}
  mode: 'add' | 'bind' = 'add'
  chainInfo = this.appService.getChainInfo()
  hostname = ''
  respData: {
    success: { count: number; msg: string }
    failed: { count: number; msg: string; href: string }
  }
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
    if (m === 'add') {
      this.mode = 'add'
    } else if (m === 'bind') {
      this.mode = 'bind'
    }
    const s = await this.serverService.getCurrentServer()
    this.hostname = this.serverService.getServerHost(s)

    const mergedList = []
    const res = await this.api.getNodeList({ magic: this.chainInfo.magic })
    for (const p in res.data) {
      mergedList.push(...res.data[p])
    }
    this.nodeList = mergedList
  }
  @asyncLoadingGenerator()
  async handleSubmit(selectedItems: any[]) {
    const hostname = this.hostname
    const magic = this.chainInfo.magic
    let res: any

    if (this.mode === 'add') {
      this.router.navigate(['node', 'add-secret'])
      return
    } else if (this.mode === 'bind') {
      const addresses = []
      res = await this.api.batchBindNodeIdentity({
        hostname,
        magic,
        addresses,
      })
    }
    if (res.code === 0) {
      const d = res.data as SuccessResponseData
      this.respData = {
        success: {
          count: d.successCount,
          msg: '绑定完成',
        },
        failed: {
          count: d.failCount,
          msg: '绑定失败',
          href: '',
        },
      }
    } else {
      this.snackBar.error(`r_${res.code}`)
    }
  }
}
