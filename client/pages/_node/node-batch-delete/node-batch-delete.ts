import { Component, ViewChild } from '@angular/core'

import './node-batch-delete.scss'
import { Api } from '@app/app.api'
import { SnackBar } from '@helpers/snackbar'
import { Router, ActivatedRoute } from '@angular/router'
import { AppService } from '@app/app.service'
import { LoadingController, ViewWillEnter } from '@ionic/angular'
import { asyncLoadingGenerator } from '@helpers/decorators'
@Component({
  selector: 'node-batch-delete',
  templateUrl: 'node-batch-delete.html',
})
export class NodeBatchDelete implements ViewWillEnter {
  nodeList = []
  constructor(
    private api: Api,
    private snackBar: SnackBar,
    private route: ActivatedRoute,
    private router: Router,
    private appService: AppService,
    private loadingController: LoadingController
  ) {}
  chainInfo = this.appService.getChainInfo()
  @asyncLoadingGenerator()
  async ionViewWillEnter() {
    const mergedList = []
    const res = await this.api.getNodeList({ magic: this.chainInfo.magic })
    for (const p in res.data) {
      mergedList.push(...res.data[p])
    }
    this.nodeList = mergedList
  }
  @asyncLoadingGenerator()
  async handleSubmit(selectedItems: any[]) {
    const hostnames = selectedItems.map(x => x.hostname)
    const res = await this.api.batchDeleteNode({
      hostnames,
      magic: this.chainInfo.magic,
    })
  }
}
