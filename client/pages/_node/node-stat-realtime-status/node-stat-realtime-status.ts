import { AfterViewInit, Component, ElementRef, ViewChild } from '@angular/core'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { Api } from '@app/app.api'
import { SnackBar } from '@helpers/snackbar'
import { AppService } from '@app/app.service'
import { LoadingController, NavController, ViewWillEnter } from '@ionic/angular'
import { NodeStatService } from '@pages/_node/node-stat.service'
import { NODE_LIST_TYPE } from '@helpers/constants'
import { Confirm } from '@helpers/confirm'
import { DatePipe, formatDate } from '@angular/common'
import './node-stat-realtime-status.scss'
import { filter, map } from 'rxjs/operators'
@Component({
  selector: 'node-stat-realtime-status',
  templateUrl: 'node-stat-realtime-status.html',
})
export class NodeStatRealtimeStatus implements ViewWillEnter {
  viewIndex = 0
  listRunning = this.nodeStatService.getRealtimeNodeList(NODE_LIST_TYPE.OPEN).pipe(map((x) => x.filter((x) => x.systemStatus !== undefined)))
  listConnecting = this.nodeStatService.getRealtimeNodeList(NODE_LIST_TYPE.ALL)
  listClosed = this.nodeStatService.getRealtimeNodeList(NODE_LIST_TYPE.CLOSED)
  constructor(private nodeStatService: NodeStatService, private loadingController: LoadingController) {}
  changeViewIndexTo(i: number) {
    this.viewIndex = i
  }
  count = {
    running: this.listRunning.pipe(map((x) => x.length)),
    closed: this.listClosed.pipe(map((x) => x.length)),
    connecting: this.listConnecting.pipe(map((x) => x.length)),
  }
  calculatePercentage(a, b) {
    return ((a / b) * 100).toFixed(2)
  }

  @asyncLoadingGenerator()
  async ionViewWillEnter() {
    this.nodeStatService.update()
  }
}
