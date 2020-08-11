import { Component, ViewChild } from '@angular/core'

import './node-batch-delegate.scss'
import { Api } from '@app/app.api'
import { SnackBar } from '@helpers/snackbar'
import { Router, ActivatedRoute } from '@angular/router'
import { AppService } from '@app/app.service'
import { LoadingController, ViewWillEnter } from '@ionic/angular'
@Component({
  selector: 'node-batch-delegate',
  templateUrl: 'node-batch-delegate.html',
})
export class NodeBatchDelegate implements ViewWillEnter {
  nodeList = [
    {name:'abc', hostname: '192.168.1.123:1384', delay: '51', address: 'w344fwqe35f4rawerw34r2wfAW2D' },
    { hostname: '192.168.1.123:1384', delay: '52', address: 'w344fwqe35f4rawerw34r2wfAW2D' },
    { hostname: '192.168.1.123:1384', delay: '53', address: 'w344fwqe35f4rawerw34r2wfAW2D' },
    { hostname: '192.168.1.123:1384', delay: '54', address: 'w344fwqe35f4rawerw34r2wfAW2D' },
    { hostname: '192.168.1.123:1384', delay: '55', address: 'w344fwqe35f4rawerw34r2wfAW2D' },
    { hostname: '192.168.1.123:1384', delay: '56', address: 'w344fwqe35f4rawerw34r2wfAW2D' },
    { hostname: '192.168.1.123:1384', delay: '57', address: 'w344fwqe35f4rawerw34r2wfAW2D' },
  ]
  constructor(
    private api: Api,
    private snackBar: SnackBar,
    private route: ActivatedRoute,
    private router: Router,
    private appService: AppService,
    private loadingController: LoadingController
  ) {}
  mode: 'add' | 'bind' = 'add'
  ionViewWillEnter() {
    this.route.queryParams.subscribe(async params => {
      const { magic, mode } = params as { [index: string]: string }
      if (!magic) {
        console.warn(`param magic is required`)
      }
      if (mode === 'add') {
        this.mode = 'add'
      } else if (mode === 'bind') {
        this.mode = 'bind'
      }
      const list = await this.api.getNodeList({ magic })
      console.log(list)
    })
  }
  async handleSubmit(selectedItems: any[]) {
    console.log(selectedItems)
    this.nodeList = this.nodeList.splice(1, 5)
  }
}
