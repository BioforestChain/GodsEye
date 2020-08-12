import { Component, ViewChild } from '@angular/core'
import './node-shutdown.scss'
import { FormControl, FormGroup, FormGroupDirective, Validators } from '@angular/forms'
import { passwordReg } from '@helpers/utils'
import { Api } from '@app/app.api'
import { ActivatedRoute, Router } from '@angular/router'
import { AppService } from '@app/app.service'
import { SnackBar } from '@helpers/snackbar'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { ViewWillEnter } from '@ionic/angular'
import { NodeService } from '@pages/_node/node.service'

@Component({
  selector: 'node-shutdown',
  templateUrl: 'node-shutdown.html',
})
export class NodeShutdown implements ViewWillEnter {
  @ViewChild(FormGroupDirective) formDirective
  public isShowPassword = false
  public form = new FormGroup({
    password: new FormControl('', [Validators.required, Validators.pattern(passwordReg)]),
  })
  ip: string
  isBatch: boolean = false
  nodeListOpened
  step: 1 | 2 | 3 = 1 // 1： 选择； 2：填表； 3：请求结果
  constructor(
    private api: Api,
    private router: Router,
    private appService: AppService,
    private snackBar: SnackBar,
    private route: ActivatedRoute,
    private nodeService: NodeService
  ) {

  }
  async ionViewWillEnter() {
    this.ip = this.route.snapshot.paramMap.get('ip')
    if (this.ip === 'null') {
      this.step = 1
      this.isBatch = true
      const nodeList = await this.nodeService.getNodeList()
      this.nodeListOpened = nodeList.opened
    } else {
      this.step = 2
      this.isBatch = false
    }
  }
  @asyncLoadingGenerator()
  async submit() {
    if (this.isBatch) {
      const res = await this.api.batchNodeClose({ magic: this.appService.getChainInfo().magic, hostnames: [] })
    }
  }
}
