import { Component, ViewChild } from '@angular/core'

import './node-batch-delete.scss'
import { Api } from '@app/app.api'
import { SnackBar } from '@helpers/snackbar'
import { Router, ActivatedRoute } from '@angular/router'
import { AppService } from '@app/app.service'
import { LoadingController, ViewWillEnter } from '@ionic/angular'
@Component({
  selector: 'node-batch-delete',
  templateUrl: 'node-batch-delete.html',
})
export class NodeBatchDelete implements ViewWillEnter {
  nodeList = [
    { hostname: '192.168.1.123:1384', delay: '51' },
    { hostname: '192.168.1.123:1384', delay: '52' },
    { hostname: '192.168.1.123:1384', delay: '53' },
    { hostname: '192.168.1.123:1384', delay: '54' },
    { hostname: '192.168.1.123:1384', delay: '55' },
    { hostname: '192.168.1.123:1384', delay: '56' },
    { hostname: '192.168.1.123:1384', delay: '57' },
  ]
  constructor(
    private api: Api,
    private snackBar: SnackBar,
    private route: ActivatedRoute,
    private router: Router,
    private appService: AppService,
    private loadingController: LoadingController
  ) {}
  ionViewWillEnter() {
    this.route.queryParams.subscribe(async params => {
      const { magic } = params as { [index: string]: string }
      if (!magic) {
        console.warn(`param magic is required`)
      }
      const list = await this.api.getNodeList({ magic })
      console.log(list)
    })
  }
  async handleSubmit(selectedItems: any[]) {
    console.log(selectedItems)
    this.nodeList=this.nodeList.splice(1, 5)
  }
}
