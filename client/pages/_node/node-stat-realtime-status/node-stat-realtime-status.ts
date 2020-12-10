import { AfterViewInit, Component, ChangeDetectorRef, ViewChild } from '@angular/core'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { Api } from '@app/app.api'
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
  node$ = this.nodeStatService.getRealtimeNode().pipe(
    filter((x) => {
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
    }),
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
  searchQuery = ''
  searchHistories = []
  isSearching = false
  removeSearchHistoryItem(item: string) {
    const idx = this.searchHistories.findIndex((x) => x === item)
    if (idx >= 0) {
      this.searchHistories.splice(idx, 1)
    }
  }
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

  constructor(private nodeStatService: NodeStatService, private api: Api, private appService: AppService, private changeDetector: ChangeDetectorRef, private loadingController: LoadingController) {}
  changeViewIndexTo(i: number) {
    this.viewIndex = i
  }
  handleSearchValueChange(e) {
    this.searchQuery = e.detail.value
  }
  @asyncLoadingGenerator()
  async submitSearch(query?: string) {
    this.searchQuery = query || this.searchQuery.trim()
    if (!this.searchQuery || this.searchQuery.length === 0) {
      this.isSearching = false
      return
    }
    const idx = this.searchHistories.findIndex((x) => x === this.searchQuery)
    if (idx < 0) {
      this.searchHistories.splice(0, 0, this.searchQuery)
    } else {
      const v = this.searchHistories[0]
      this.searchHistories[0] = this.searchQuery
      this.searchHistories[idx] = v
    }
    this.list = []
    this.isSearching = false
    this.nodeStatService.update()
  }

  calculatePercentage(a, b) {
    return ((a / b) * 100).toFixed(2)
  }

  @asyncLoadingGenerator()
  async ionViewWillEnter() {
    this.nodeStatService.update()
  }
}
