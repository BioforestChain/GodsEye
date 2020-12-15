import { AfterViewInit, Component, ChangeDetectorRef, ViewChild } from '@angular/core'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { Api, silentCallback } from '@app/app.api'
import { SnackBar } from '@helpers/snackbar'
import { AppService } from '@app/app.service'
import { LoadingController, NavController, ViewWillEnter } from '@ionic/angular'
import { NodeStatService } from '@pages/_node/node-stat.service'
import { AnimationDuration, NODE_LIST_TYPE } from '@helpers/constants'
import { Confirm } from '@helpers/confirm'
import { DatePipe, formatDate } from '@angular/common'
import './node-stat-realtime-status.scss'
import { of } from 'rxjs'
import { filter, map, tap } from 'rxjs/operators'
import { NodeService } from '../node.service'
@Component({
  selector: 'node-stat-realtime-status',
  templateUrl: 'node-stat-realtime-status.html',
})
export class NodeStatRealtimeStatus implements ViewWillEnter, AfterViewInit {
  animationDuration = AnimationDuration

  viewIndex = 0

  @ViewChild('default') defaultView
  @ViewChild('search') searchView
  chainInfo = this.appService.getChainInfo()
  get activeTemplateOutlet() {
    return this.isSearching ? this.searchView : this.defaultView
  }
  nodeList$ = this.nodeService.nodeListObservable.pipe(
    tap((list) => {
      this.list = list.filter((x) => {
        if (!this.searchQuery || this.searchQuery.length === 0) {
          return true
        }
        let match = false
        for (const v of ['name', 'hostname', 'port']) {
          if (x[v]) {
            const value = `${x[v]}`
            if (value.indexOf(this.searchQuery) >= 0) {
              match = true
              break
            }
          }
        }
        return match
      })
      this.updateSystemStatus()
    })
  )

  list = []
  isSearching = false
  searchQuery
  ngAfterViewInit() {
    this.changeDetector.detectChanges()
  }

  get listRunning() {
    return this.list.filter((x) => x.status === NODE_LIST_TYPE.OPEN && x.systemStatus !== undefined)
  }
  get listConnecting() {
    return this.list.filter((x) => x.status === NODE_LIST_TYPE.ALL)
  }
  get listClosed() {
    return this.list.filter((x) => x.status === NODE_LIST_TYPE.CLOSED)
  }

  constructor(
    private nodeStatService: NodeStatService,
    private nodeService: NodeService,
    private api: Api,
    private appService: AppService,
    private changeDetector: ChangeDetectorRef,
    private loadingController: LoadingController
  ) {}
  changeViewIndexTo(i: number) {
    this.viewIndex = i
  }

  @asyncLoadingGenerator()
  async submitSearch(query?: string) {
    this.searchQuery = query
    this.list = []
    this.isSearching = false
  }

  calculatePercentage(a, b) {
    return ((a / b) * 100).toFixed(2)
  }
  async updateSystemStatus() {
    const res = await this.api.getRealtimeNodeInfo(
      {
        gensisBlockSignature: this.chainInfo.gensisBlockSignature,
      },
      { callback: silentCallback }
    )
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

  @asyncLoadingGenerator()
  async ionViewWillEnter() {}
}
