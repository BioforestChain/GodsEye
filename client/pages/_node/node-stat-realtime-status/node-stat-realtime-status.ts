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
import { of } from 'rxjs'
import { filter, map, tap } from 'rxjs/operators'
@Component({
  selector: 'node-stat-realtime-status',
  templateUrl: 'node-stat-realtime-status.html',
})
export class NodeStatRealtimeStatus implements ViewWillEnter {
  viewIndex = 0
  node$ = this.nodeStatService.getRealtimeNode().pipe(
    tap((node) => {
      const idx = this.list.findIndex((x) => x._id === node._id)
      if (idx < 0) {
        this.list.push(node)
      } else {
        this.list[idx] = node
      }
    })
  )
  list = []

  get listRunning() {
    return this.list.filter((x) => x.status === NODE_LIST_TYPE.OPEN && x.systemStatus !== undefined)
  }
  get listConnecting() {
    return this.list.filter((x) => x.status === NODE_LIST_TYPE.ALL)
  }
  get listClosed() {
    return this.list.filter((x) => x.status === NODE_LIST_TYPE.CLOSED)
  }

  constructor(private nodeStatService: NodeStatService, private loadingController: LoadingController) {}
  changeViewIndexTo(i: number) {
    this.viewIndex = i
  }

  calculatePercentage(a, b) {
    return ((a / b) * 100).toFixed(2)
  }

  @asyncLoadingGenerator()
  async ionViewWillEnter() {
    this.nodeStatService.update()
  }
}
