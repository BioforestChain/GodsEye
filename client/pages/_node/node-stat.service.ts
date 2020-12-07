/**
 * 节点统计相关服务
 */

import { Injectable } from '@angular/core'
import { Api, ApiNodeListItem, ApiSystemStatus, silentCallback } from '@app/app.api'
import { AppService } from '@app/app.service'
import { NODE_LIST_TYPE } from '@helpers/constants'
import { cryptoSha256 } from '@helpers/utils'
import { ReplaySubject, BehaviorSubject, Observable, from, interval, of, timer } from 'rxjs'
import { map, catchError, delay, repeat, take, tap, filter, mergeMap, debounce } from 'rxjs/operators'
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
  private _realtimeNodeListSubject = new ReplaySubject<RealtimeNode[]>(1)
  private _realtimeNodeList: RealtimeNode[] = []

  // 控制节点访问systemStatus api的速率,防止重复访问接口 <_id,ongoing>
  private _nodeRateControlMap = new Map<string, boolean>()

  private _chainInfo = this.appService.getChainInfo()

  constructor(private nodeService: NodeService, private api: Api, private appService: AppService) {
    setInterval((_) => {
      this._updateFromServer()
    }, 10 * 1000)
    this.nodeService.nodeListObservable.pipe(debounce((x) => interval(2000))).subscribe(async (list) => {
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
  private _updateSystemStatus() {
    for (const x of this._realtimeNodeList) {
      if (this._nodeRateControlMap.get(x._id)) {
        continue
      }
      if (x.status !== NODE_LIST_TYPE.OPEN) {
        continue
      }

      this._nodeRateControlMap.set(x._id, true)
      this._fetchSystemStatus(x)
        .then((ret) => {
          if (ret.data && ret.data.data) {
            x.systemStatus = ret.data.data.systemStatus
          }
        })
        .catch((e) => {
          x.status = NODE_LIST_TYPE.CLOSED
          console.log(`failed to fetch system status for ${x.name} (${x.hostname}:${x.port}) `, e)
        })
        .finally(() => {
          this._nodeRateControlMap.delete(x._id)
        })
    }
  }
  private async _updateFromServer() {
    this._updateSystemStatus()
    this._realtimeNodeListSubject.next(this._realtimeNodeList)
  }
  // 节点收益统计
  getRewardsTotal() {
    return timer(0, 10 * 1000).pipe(
      map((x) => from(this._fetchRewardsTotal())),
      mergeMap((x) => x)
    )
  }
  // 收益数据,通常图表展示用
  getRewards() {
    return from(this._fetchRewards())
  }
  // 预警数据计数
  getAlertCount() {
    return timer(0, 10 * 1000).pipe(
      map((x) => from(this._fetchAlertCount())),
      mergeMap((x) => x)
    )
  }
  getRealtimeNodeList(status: NODE_LIST_TYPE) {
    return this._realtimeNodeListSubject.pipe(map((x) => x.filter((n) => n.status === status)))
  }
  // 统计节点数
  getStatNodeCount(): Observable<StatNode> {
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
    return await this.api.getSystemStatus(
      {
        hostname: node.hostname,
        gensisBlockSignature: this._chainInfo.gensisBlockSignature,
        port: node.port,
        data: {
          verifyType: '001',
          verifyKey: node.password,
        },
      },
      {
        callback: silentCallback,
      }
    )
  }

  private _fetchRewards(): Promise<number[]> {
    const data = new Array(180).fill(0).map((x) => Math.round(Math.random() * 100))
    return new Promise((resolve, reject) => {
      setTimeout((_) => {
        resolve(data)
      }, 3000)
    })
  }
  private async _fetchAlertCount(): Promise<StatAlert> {
    const s = await this.api.getNodeStatAlertCount(
      {
        gensisBlockSignature: this._chainInfo.gensisBlockSignature,
      },
      {
        callback: silentCallback,
      }
    )
    if (s.code === 0) {
      return { ...s.data, missedBlock: s.data.behindHeight }
    } else {
      return { cpu: 0, memory: 0, disk: 0, missedBlock: 0 }
    }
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
