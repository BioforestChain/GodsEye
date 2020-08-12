import { Component, ViewChild } from '@angular/core'
import './node-shutdown.scss'
import { FormControl, FormGroup, FormGroupDirective, Validators } from '@angular/forms'
import { passwordReg } from '@helpers/utils'
import { Api } from '@app/app.api'
import { ActivatedRoute, Router } from '@angular/router'
import { AppService } from '@app/app.service'
import { SnackBar } from '@helpers/snackbar'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { LoadingController, ViewWillEnter } from '@ionic/angular'
import { NodeService } from '@pages/_node/node.service'

@Component({
  selector: 'node-shutdown',
  templateUrl: 'node-shutdown.html',
})
export class NodeShutdown implements ViewWillEnter {
  @ViewChild('selectionList') selectionList
  ip: string
  nodeListOpened
  step: 1 | 2 | 3 = 1 // 1： 选择； 2：填表； 3：请求结果
  selectedList: string[]
  constructor(
    private api: Api,
    private router: Router,
    private appService: AppService,
    private snackBar: SnackBar,
    private route: ActivatedRoute,
    private nodeService: NodeService,
    private loadingController: LoadingController
  ) {
  }
  async ionViewWillEnter() {
    const nodeList = await this.nodeService.getNodeList()
    this.nodeListOpened = nodeList.opened
  }
  get selectAll() {
    try {
      if (this.selectionList.selectedOptions.selected.length === this.nodeListOpened.length) {
        return 'checked'
      }
    } catch (e) {
      return 'unchecked'
    }
    return 'unchecked'
  }
  setSelectAll() {
    if (this.selectionList.selectedOptions.selected.length === this.nodeListOpened.length) {
      this.selectionList.deselectAll()
    } else {
      this.selectionList.selectAll()
    }
  }
  @asyncLoadingGenerator()
  async confirmSelect() {
    this.selectedList = this.selectionList.selectedOptions.selected.map(item => item.value)
    const res = await this.api.batchNodeClose({ magic: this.appService.getChainInfo().magic, hostnames: this.selectedList })
    if (res.code === 0) {

    } else {
      this.snackBar.error(`r_${res.code}`)
    }
  }

}
