/**
 * 节点统计相关服务
 */

import { Injectable } from '@angular/core'
import { Api, ApiNodeListItem, ApiSystemStatus } from '@app/app.api'
import { AppService } from '@app/app.service'
import { NODE_LIST_TYPE } from '@helpers/constants'
import { cryptoSha256 } from '@helpers/utils'
import { ReplaySubject, BehaviorSubject, Observable, from, interval, of } from 'rxjs'
import { map, catchError, delay, repeat, take, tap, filter } from 'rxjs/operators'
import { NodeService, NodeDetail } from './node.service'

interface StatNode {
  running: number
  closed: number
  connecting: number
  all: number
}
interface StatAlert {
  cpu: number
  disk: number
  memory: number
  missedBlock: number
}
interface StatRewardsTotal {
  total: number
  yesterday: number
}
interface RealtimeNode extends NodeDetail, ApiSystemStatus {}
@Injectable()
export class NodeStatService {
  private _rewards = new ReplaySubject<number[]>(1)
  private _alertCount = new BehaviorSubject<StatAlert>({ disk: 0, cpu: 0, missedBlock: 0, memory: 0 })
  private _rewardsTotal = new BehaviorSubject<StatRewardsTotal>({ yesterday: 0, total: 0 })

  private __realtimeNodeListOpen = new ReplaySubject<RealtimeNode[]>(1)
  private __realtimeNodeListConnecting = new ReplaySubject<RealtimeNode[]>(1)
  private __realtimeNodeListClosed = new ReplaySubject<RealtimeNode[]>(1)

  private _chainInfo = this.appService.getChainInfo()

  // 统计节点数
  NODE_COUNT: Observable<StatNode> = this.nodeService.nodeListObservable.pipe(
    map((list) => {
      const running = list.filter((x) => x.status === NODE_LIST_TYPE.OPEN).length
      const closed = list.filter((x) => x.status === NODE_LIST_TYPE.CLOSED).length
      // 我也不知道为啥连接中是ALL，从nodelist抄的
      const connecting = list.filter((x) => x.status === NODE_LIST_TYPE.ALL).length
      return { running, closed, connecting, all: list.length }
    })
  )
  // 收益数据,通常图表展示用
  REWARDS = this._rewards.asObservable()

  constructor(private nodeService: NodeService, private api: Api, private appService: AppService) {
    this._updateFromServer()
    this.nodeService.nodeListObservable.subscribe(async (list) => {
      const realtimeNodeList: RealtimeNode[] = list.map((x) => ({ ...x }))

      // 先更新一遍，有初始值
      this.__realtimeNodeListOpen.next(realtimeNodeList.filter((x) => x.systemStatus !== undefined))
      this.__realtimeNodeListConnecting.next(realtimeNodeList.filter((x) => x.status === NODE_LIST_TYPE.ALL))
      this.__realtimeNodeListClosed.next(realtimeNodeList.filter((x) => x.status === NODE_LIST_TYPE.CLOSED))

      for (const x of realtimeNodeList) {
        try {
          const ret = await this._fetchSystemStatus(x)
          if (ret.data && ret.data.data) {
            x.systemStatus = ret.data.data.systemStatus
          }
        } catch (e) {
          console.log(`failed to fetch system status for ${x.name} (${x.hostname}:${x.port}) : ${e}`)
        }
      }
      // 获取完之后，再更新一遍
      this.__realtimeNodeListOpen.next(realtimeNodeList.filter((x) => x.systemStatus !== undefined))
      this.__realtimeNodeListConnecting.next(realtimeNodeList.filter((x) => x.status === NODE_LIST_TYPE.ALL))
      this.__realtimeNodeListClosed.next(realtimeNodeList.filter((x) => x.status === NODE_LIST_TYPE.CLOSED))
    })
  }
  private async _updateFromServer() {
    const rewards = await this._fetchRewards()
    this._rewards.next(rewards)

    const alertCount = await this._fetchAlertCount()
    this._alertCount.next(alertCount)

    const rewardsTotal = await this._fetchRewardsTotal()
    this._rewardsTotal.next(rewardsTotal)

    setTimeout((_) => this._updateFromServer(), 10 * 1000)
  }
  // 节点收益统计
  getRewardsTotal() {
    return this._rewardsTotal.asObservable()
  }
  // 预警数据计数
  getAlertCount() {
    return this._alertCount.asObservable()
  }
  getRealtimeNodeList(status: NODE_LIST_TYPE): Observable<RealtimeNode[]> {
    switch (status) {
      case NODE_LIST_TYPE.OPEN:
        return this.__realtimeNodeListOpen.asObservable()
      case NODE_LIST_TYPE.ALL:
        return this.__realtimeNodeListConnecting.asObservable()
      case NODE_LIST_TYPE.CLOSED:
        return this.__realtimeNodeListClosed.asObservable()
      default:
        return of([])
    }
  }
  getStatNodeCount() {
    return this.nodeService.nodeListObservable.pipe(
      map((list) => {
        const running = list.filter((x) => x.status === NODE_LIST_TYPE.OPEN).length
        const closed = list.filter((x) => x.status === NODE_LIST_TYPE.CLOSED).length
        // 我也不知道为啥连接中是ALL，从nodelist抄的
        const connecting = list.filter((x) => x.status === NODE_LIST_TYPE.ALL).length
        return { running, closed, connecting, all: list.length }
      })
    )
  }
  private async _fetchSystemStatus(node: NodeDetail) {
    return await this.api.getSystemStatus({
      hostname: node.hostname,
      gensisBlockSignature: this._chainInfo.gensisBlockSignature,
      port: node.port,
      data: {
        verifyType: '001',
        verifyKey: node.password,
      },
    })
  }

  private _fetchRewards(): Promise<number[]> {
    const data = new Array(180).fill(0).map((x) => Math.round(Math.random() * 100))
    return new Promise((resolve, reject) => {
      setTimeout((_) => {
        resolve(data)
      }, 3000)
    })
  }
  private _fetchAlertCount(): Promise<StatAlert> {
    return new Promise((resolve, reject) => {
      setTimeout((_) => {
        resolve({
          cpu: 90,
          disk: 54,
          memory: 91,
          missedBlock: 5,
        })
      }, 3000)
    })
  }
  private _fetchRewardsTotal(): Promise<StatRewardsTotal> {
    return new Promise((resolve, reject) => {
      setTimeout((_) => {
        resolve({
          total: 23462837132,
          yesterday: 1923,
        })
      }, 3000)
    })
  }
}
