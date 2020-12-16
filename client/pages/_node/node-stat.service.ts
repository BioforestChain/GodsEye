import { Injectable } from '@angular/core'
import { Api, ApiNodeStatAlerts, ApiNodeStatRewardListItem, ApiRealtimeNodeInfo, ApiSystemStatus, silentCallback } from '@app/app.api'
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

interface NodeStatRewardListItem extends ApiNodeStatRewardListItem {
  reward: bigint
}

// 更新间隔
const UPDATE_INTERVAL = 5 * 60 * 1000
@Injectable()
export class NodeStatService {
  private _chainInfo = this.appService.getChainInfo()

  constructor(private nodeService: NodeService, private api: Api, private appService: AppService) {}
  update() {
    this.nodeService.updateNodeList()
  }
  // 收益详情数据，带节点信息
  getRewardsList(timestamp: number, keyword?: string): Observable<NodeStatRewardListItem[]> {
    return from(
      this.api.getNodeStatRewardList({
        gensisBlockSignature: this._chainInfo.gensisBlockSignature,
        timestamp,
        keyword,
      })
    ).pipe(
      map((x) => x.data.map((x) => ({ ...x, reward: BigInt(x.profit) }))),
      catchError((err) => of([]))
    )
  }
  getRealtimeNodes(): Observable<ApiRealtimeNodeInfo> {
    return timer(0, UPDATE_INTERVAL).pipe(
      map((x) =>
        from(
          this.api.getRealtimeNodeInfo(
            {
              gensisBlockSignature: this._chainInfo.gensisBlockSignature,
            },
            {
              callback: silentCallback,
            }
          )
        )
      ),
      mergeMap((x) => x),
      map((s) => {
        if (s.code === 0) {
          return s.data
        } else {
          throw new Error(s.message)
        }
      }),
      catchError((err) => of(null))
    )
  }
  // 统计节点数
  getStatNodeCount(): Observable<StatNode> {
    return this.nodeService.nodeListObservable.pipe(
      map((list) => {
        const running = list.filter((x) => x.status === NODE_LIST_TYPE.OPEN).length
        const closed = list.filter((x) => x.status === NODE_LIST_TYPE.CLOSED).length
        // 我也不知道为啥连接中是ALL，从nodelist抄的
        const connecting = list.filter((x) => x.status === NODE_LIST_TYPE.ALL).length
        return { running, closed, connecting, all: list.filter((x) => x.status !== NODE_LIST_TYPE.NOT_MATCH).length }
      })
    )
  }
}
