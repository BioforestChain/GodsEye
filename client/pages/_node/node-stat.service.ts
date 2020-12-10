import { Injectable } from '@angular/core'
import { Api, ApiNodeStatRewardListItem, ApiSystemStatus, silentCallback } from '@app/app.api'
import { AppService } from '@app/app.service'
import { NODE_LIST_TYPE } from '@helpers/constants'
import { Observable, from, of, timer, iif } from 'rxjs'
import { map, catchError, delay, repeat, take, tap, filter, mergeMap, debounce } from 'rxjs/operators'
import { NodeService, NodeDetail } from './node.service'

export interface StatNode {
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
  // 收益详情数据，带节点信息
  getRewardsList(timestamp: number, keyword: string): Observable<ApiNodeStatRewardListItem[]> {
    return of(
      new Array(5).fill(0).map((x) => {
        const rnd = () => {
          return Math.round(Math.random() * 10)
        }
        return {
          name: `节点${rnd()}`,
          hostname: `${rnd()}.${rnd()}.${rnd()}.${rnd()}`,
          profit: rnd() * 1000000,
        } as ApiNodeStatRewardListItem
      })
    )
    return from(
      this.api.getNodeStatRewardList({
        gensisBlockSignature: this._chainInfo.gensisBlockSignature,
        timestamp,
        keyword,
      })
    ).pipe(
      map((x) => x.data),
      catchError((err) => of([]))
    )
  }
  // 预警数据计数
  getAlertCount(): Observable<StatAlert> {
    const defaultValue = { cpu: 0, memory: 0, disk: 0, missedBlock: 0 }
    const fetchAlertCount = this.api.getNodeStatAlertCount(
      {
        gensisBlockSignature: this._chainInfo.gensisBlockSignature,
      },
      {
        callback: silentCallback,
      }
    )
    return timer(0, UPDATE_INTERVAL).pipe(
      map((x) => from(fetchAlertCount)),
      mergeMap((x) => x),
      map((s) => {
        if (s.code !== 0) {
          return { ...s.data, missedBlock: s.data.behindHeight }
        } else {
          throw new Error(s.message)
        }
      }),
      catchError((err) => of(defaultValue))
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
}
