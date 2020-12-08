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
  getRewards() {
    return from(this._fetchRewards())
  }
  // 预警数据计数
  getAlertCount() {
    return timer(0, UPDATE_INTERVAL).pipe(
      map((x) => from(this._fetchAlertCount())),
      mergeMap((x) => x)
    )
  }
  getRealtimeNode(): Observable<RealtimeNode> {
    const o1 = this.nodeService.nodeListObservable.pipe(
      mergeMap((x) => x),
      tap((x) => {
        // 初始化状态
        const initialState: State = {
          lastApiInvokeTimestamp: 0,
          systemStatus: undefined,
        }
        this._stateMap.set(x._id, initialState)
      }),
      map((node) => {
        const timed = timer(0, UPDATE_INTERVAL).pipe(
          map((x) => from(this._fetchSystemStatus(node))),
          mergeMap((x) => x),
          map((x) => {
            const state = this._stateMap.get(x._id)
            if (state.systemStatus) {
              return { ...x, ...state.systemStatus } as RealtimeNode
            } else {
              return x as RealtimeNode
            }
          })
        )
        // 只更新在线的节点
        return iif(() => node.status === NODE_LIST_TYPE.OPEN, timed, of(node as RealtimeNode))
      }),
      mergeMap((x) => x)
    )
    return o1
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
    if (Date.now() - state.lastApiInvokeTimestamp < UPDATE_INTERVAL) {
      return node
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
    state.lastApiInvokeTimestamp = Date.now()
    if (res.data && res.data.data) {
      // node.systemStatus = res.data.data.systemStatus
      state.systemStatus = res.data.data
    }
    return node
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
