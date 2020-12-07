/**
 * 节点统计相关服务
 */

import { Injectable } from '@angular/core'
import { Api, ApiNodeListItem, ApiSystemStatus } from '@app/app.api'
import { AppService } from '@app/app.service'
import { NODE_LIST_TYPE } from '@helpers/constants'
import { cryptoSha256 } from '@helpers/utils'
import { ReplaySubject, BehaviorSubject, Observable, from, interval, of } from 'rxjs'
import { map, catchError, delay, repeat, take, tap, filter, mergeMap,debounce } from 'rxjs/operators'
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
  private _rewardsSubject = new ReplaySubject<number[]>(1)
  private _alertCountSubject = new BehaviorSubject<StatAlert>({ disk: 0, cpu: 0, missedBlock: 0, memory: 0 })
  private _rewardsTotalSubject = new BehaviorSubject<StatRewardsTotal>({ yesterday: 0, total: 0 })
  private _realtimeNodeListSubject = new ReplaySubject<RealtimeNode[]>(1)
  private _realtimeNodeList: RealtimeNode[] = []

  // 控制节点访问systemStatus api的速率,防止重复访问接口 <_id,ongoing>
  private _nodeRateControlMap = new Map<string, boolean>()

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
  REWARDS = this._rewardsSubject.asObservable()

  constructor(private nodeService: NodeService, private api: Api, private appService: AppService) {
    this._updateFromServer()
    this.nodeService.nodeListObservable.pipe(
      debounce(x=>interval(2000))
    ).subscribe(async (list) => {
      this._updateRealtimeNodeList(list)
      // 获取system status前先更新一遍，以免observable没值产出
      this._realtimeNodeListSubject.next(this._realtimeNodeList)
      await this._updateSystemStatus()
      this._realtimeNodeListSubject.next(this._realtimeNodeList)
    })
  }
  update() {
    this.nodeService.updateNodeList()
  }
  private _updateRealtimeNodeList(list: NodeDetail[]) {
    for (const newNode of list) {
      const index = this._realtimeNodeList.findIndex((x) => x._id === newNode._id)
      if (index < 0) {
        this._realtimeNodeList.push(newNode)
      } else {
        // 这样 systemStatus不会被覆盖掉，会保留
        this._realtimeNodeList[index] = { ...this._realtimeNodeList[index], ...newNode }
      }
    }
  }
  private async _updateSystemStatus() {
    for (const x of this._realtimeNodeList) {
      if (this._nodeRateControlMap.get(x._id)) {
        continue
      }
      try {
        // console.log(`fetching system status of ${x.name}`)
        this._nodeRateControlMap.set(x._id, true)
        const ret = await this._fetchSystemStatus(x)

        if (ret.data && ret.data.data) {
          x.systemStatus = ret.data.data.systemStatus
        }
      } catch (e) {
        x.status = NODE_LIST_TYPE.CLOSED
        console.log(`failed to fetch system status for ${x.name} (${x.hostname}:${x.port}) : ${e}`)
      } finally {
        this._nodeRateControlMap.delete(x._id)
      }
    }
  }
  private async _updateFromServer() {
    const rewards = await this._fetchRewards()
    this._rewardsSubject.next(rewards)

    const alertCount = await this._fetchAlertCount()
    this._alertCountSubject.next(alertCount)

    const rewardsTotal = await this._fetchRewardsTotal()
    this._rewardsTotalSubject.next(rewardsTotal)

    this._updateSystemStatus()
    this._realtimeNodeListSubject.next(this._realtimeNodeList)

    setTimeout((_) => this._updateFromServer(), 10 * 1000)
  }
  // 节点收益统计
  getRewardsTotal() {
    return this._rewardsTotalSubject.asObservable()
  }
  // 预警数据计数
  getAlertCount() {
    return this._alertCountSubject.asObservable()
  }
  getRealtimeNodeList(status: NODE_LIST_TYPE) {
    return this._realtimeNodeListSubject.pipe(map((x) => x.filter((n) => n.status === status)))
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
