import { Component, ViewChild } from '@angular/core'

import './node-batch-delegate.scss'
import { Api } from '@app/app.api'
import { SnackBar } from '@helpers/snackbar'
import { Router, ActivatedRoute } from '@angular/router'
import { AppService } from '@app/app.service'
import { LoadingController, ViewWillEnter } from '@ionic/angular'
import { asyncLoadingGenerator } from '@helpers/decorators'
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
    private loadingController: LoadingController
  ) {}
  mode: 'add' | 'bind' = 'add'
  chainInfo = this.appService.getChainInfo()
  @asyncLoadingGenerator()
  async ionViewWillEnter() {
    const m = this.route.snapshot.paramMap.get('mode')
    if (m === 'add') {
      this.mode = 'add'
    } else if (m === 'bind') {
      this.mode = 'bind'
    }
    
    const mergedList = []
    const res = await this.api.getNodeList({ magic: this.chainInfo.magic })
    for (const p in res.data) {
      mergedList.push(...res.data[p])
    }
    this.nodeList = mergedList
  }
  async handleSubmit(selectedItems: any[]) {
    if(this.mode==='add'){

    }else if(this.mode==='bind'){

    }
  }
}
