/**
 * 节点统计相关服务
 */

import { Injectable } from '@angular/core'
import { Api } from '@app/app.api'
import { NODE_LIST_TYPE } from '@helpers/constants'
import { ReplaySubject, Observable, from, interval, of } from 'rxjs'
import { map, catchError, delay, repeat } from 'rxjs/operators'
import { NodeService } from './node.service'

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
@Injectable()
export class NodeStatService {
  private _rewards = new ReplaySubject<number[]>(1)
  private _alertCount = new ReplaySubject<StatAlert>(1)
  private _rewardsTotal = new ReplaySubject<StatRewardsTotal>(1)

  // 节点收益统计
  REWARDS_TOTAL = this._rewardsTotal.asObservable()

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

  // 预警数据计数
  ALERT_COUNT = this._alertCount.asObservable()

  constructor(private nodeService: NodeService, private api: Api) {
    this._updateFromServer()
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
