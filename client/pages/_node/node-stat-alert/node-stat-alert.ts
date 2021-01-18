import { AfterViewInit, Component, ElementRef, ViewChild } from '@angular/core'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { Api, ApiNodeStatAlertDetailType } from '@app/app.api'
import { SnackBar } from '@helpers/snackbar'
import { AppService } from '@app/app.service'
import { LoadingController, NavController, ViewWillEnter } from '@ionic/angular'
import { NodeService } from '@pages/_node/node.service'
import { Confirm } from '@helpers/confirm'
import { DatePipe, formatDate } from '@angular/common'
import './node-stat-alert.scss'
import { ActivatedRoute } from '@angular/router'
import { tap, map, take } from 'rxjs/operators'
import { NodeStatService } from '../node-stat.service'
@Component({
  selector: 'node-stat-alert',
  templateUrl: 'node-stat-alert.html',
})
export class NodeStatAlert implements ViewWillEnter {
  constructor(
    private route: ActivatedRoute,
    private api: Api,
    private appService: AppService,
    private nodeService: NodeService,
    private snackBar: SnackBar,
    private nodeStatService: NodeStatService,
    private loadingController: LoadingController
  ) {}
  viewIndex = 0
  chainInfo = this.appService.getChainInfo()
  changeViewIndexTo(i: number) {
    this.viewIndex = i
  }
  _alertType: ApiNodeStatAlertDetailType = 'memory'
  _alertTypeList = {
    memory: '内存',
    disk: '磁盘',
    cpu: 'CPU',
    behindHeight: '区块落后',
  }

  list = []
  loading = false
  get alertType() {
    return this._alertTypeList[this._alertType]
  }
  async updateSystemStatus() {
    const res = await this.api.getRealtimeNodeInfo({
      gensisBlockSignature: this.chainInfo.gensisBlockSignature,
    })
    this.list = res.data.result[this._alertType]
    this.list.forEach((x) => {
      if (!Array.isArray(res.data.nodeStatus)) {
        return
      }
      const systemStatus = res.data.nodeStatus.find((v) => v.nodeId === x._id)
      if (systemStatus) {
        x.systemStatus = systemStatus.systemStatus
      }
    })
  }

  
  async ionViewWillEnter() {
    this.loading = true
    this._alertType = this.route.snapshot.paramMap.get('type') as ApiNodeStatAlertDetailType
    await this.updateSystemStatus()
    const list = await this.nodeService.nodeListObservable.pipe(take(1)).toPromise()
    this.list.forEach(x=>{
      const detail = list.find(v=>v._id===x._id)
      if(detail){
        x.height = detail.height
        x.port = detail.port
      }
    })
    this.loading = false
  }
}
