import { AfterViewInit, Component, ElementRef, ViewChild } from '@angular/core'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { Api } from '@app/app.api'
import { SnackBar } from '@helpers/snackbar'
import { AppService } from '@app/app.service'
import { LoadingController, NavController, ViewWillEnter } from '@ionic/angular'
import { NodeService } from '@pages/_node/node.service'
import { Confirm } from '@helpers/confirm'
import { DatePipe, formatDate } from '@angular/common'
import './node-stat-alert.scss'
import { ActivatedRoute } from '@angular/router'
type AlertTypes = 'memory' | 'disk' | 'cpu' | 'missed-block'
@Component({
  selector: 'node-stat-alert',
  templateUrl: 'node-stat-alert.html',
})
export class NodeStatAlert implements ViewWillEnter {
  constructor(
    private route: ActivatedRoute,
    private api: Api,
    private appService: AppService,
    private snackBar: SnackBar,
    private loadingController: LoadingController
  ) {}
  viewIndex = 0
  chainInfo = this.appService.getChainInfo()
  changeViewIndexTo(i: number) {
    this.viewIndex = i
  }
  _alertType: AlertTypes = 'memory'
  _alertTypeList = {
    memory: '内存',
    disk: '磁盘',
    cpu: 'CPU',
    'missed-block': '掉块',
  }
  nodeList = []
  get alertType() {
    return this._alertTypeList[this._alertType]
  }
  @asyncLoadingGenerator()
  async ionViewWillEnter() {
    this._alertType = this.route.snapshot.paramMap.get('type') as AlertTypes
    let apiType: string = this._alertType
    if (apiType === 'missed-block') {
      apiType = 'behindHeight'
    }
    const res = await this.api.getNodeStatAlertDetail({
      gensisBlockSignature: this.chainInfo.gensisBlockSignature,
      type: apiType as any,
    })
    if (res.code === 0) {
      this.nodeList = res.data
    } else {
      this.snackBar.error(`r_${res.code}`)
    }
  }
}
