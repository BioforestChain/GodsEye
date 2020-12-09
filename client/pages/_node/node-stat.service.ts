/**
 * 节点统计相关服务
 */

import { Injectable } from '@angular/core'
import { Api, ApiNodeListItem, ApiSystemStatus, silentCallback } from '@app/app.api'
import { AppService } from '@app/app.service'
import { NODE_LIST_TYPE } from '@helpers/constants'
import { cryptoSha256 } from '@helpers/utils'
import { ReplaySubject, BehaviorSubject, Observable, from, interval, of, timer, iif } from 'rxjs'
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
interface State {
  // 只记录节点的系统状态信息，其他信息直接信任node-service
  systemStatus?: ApiSystemStatus
  //  控制节点访问systemStatus api的速率,防止重复访问接口
  lastApiInvokeTimestamp: number
}

// 更新间隔
const UPDATE_INTERVAL = 10 * 1000
@Injectable()
export class NodeStatService {
  private _stateMap = new Map<string, State>()

  private _chainInfo = this.appService.getChainInfo()

  constructor(private nodeService: NodeService, private api: Api, private appService: AppService) {}
  update() {
    this.nodeService.updateNodeList()
  }

  // 节点收益统计
  getRewardsTotal() {
    return timer(0, UPDATE_INTERVAL).pipe(
      map((x) => from(this._fetchRewardsTotal())),
      mergeMap((x) => x)
    )
  }
  // 收益数据,通常图表展示用
  getRewards(startTimestamp: number) {
    return from(this._fetchRewards(startTimestamp))
  }
  // 预警数据计数
  getAlertCount() {
    return timer(0, UPDATE_INTERVAL).pipe(
      map((x) => from(this._fetchAlertCount())),
      mergeMap((x) => x),
      map((x) => x || { cpu: 0, memory: 0, disk: 0, missedBlock: 0 })
    )
  }
  getRealtimeNode(): Observable<RealtimeNode> {
    let output = this.nodeService.nodeListObservable.pipe(mergeMap((x) => x))
    output = output.pipe(
      tap((x) => {
        // 初始化状态
        const initialState: State = {
          lastApiInvokeTimestamp: 0,
          systemStatus: undefined,
        }
        if (!this._stateMap.has(x._id)) {
          this._stateMap.set(x._id, initialState)
        }
      }),
      map((node) => {
        // 获取systemStatus需要执行时间，所以把检测时间缩短，否则可能需要等2x的UPDATE_INTERVAL才能得到更新
        const timed: Observable<RealtimeNode> = timer(0, UPDATE_INTERVAL / 2).pipe(
          map((_) => from(this._fetchSystemStatus(node))),
          mergeMap((x) => x),
          // statusMap 有为每个节点初始化，所以不需要空判断
          // 返回的节点如果有systemStatus则加上，没有就不加
          map((_) => Object.assign({}, node, this._stateMap.get(node._id).systemStatus))
        )
        // 只更新在线的节点
        return iif(() => node.status === NODE_LIST_TYPE.OPEN, timed, of(node as RealtimeNode))
      }),
      mergeMap((x) => x)
    )
    return output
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
    const state = this._stateMap.get(node._id)
    const now = Date.now()

    const elapsedTime = now - state.lastApiInvokeTimestamp

    if (elapsedTime < UPDATE_INTERVAL) {
      // console.log(`${node.name} time -> ${elapsedTime}`)
      return
    }

    const res = await this.api.getSystemStatus(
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
    state.lastApiInvokeTimestamp = now
    if (res.data && res.data.data) {
      // node.systemStatus = res.data.data.systemStatus
      state.systemStatus = res.data.data
    }
  }

  private async _fetchRewards(timestamp: number): Promise<number[]> {
    const data = new Array(60).fill(0).map((x) => Math.round(Math.random() * 100))
    return new Promise((resolve, reject) => {
      setTimeout((_) => {
        resolve(data)
      }, 3000)
    })

    const res = await this.api.getNodeStatRewardSummary({
      gensisBlockSignature: this._chainInfo.gensisBlockSignature,
      timestamp,
    })
    res.data.sort((a, b) => a.profitTime - b.profitTime)
    return res.data.map((x) => x.profit)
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
