import { Injectable, OnInit } from '@angular/core'
import { Subject } from 'rxjs'
import { AppService } from '@app/app.service'
import { Api } from '@app/app.api'
import { NODE_LIST_TYPE } from '@helpers/constants'

interface NodeDetail { [NODE_LIST_TYPE: string]: { createAt: string, delegates: string[], hostname: string, name: string, port: number, updateAt: string }[] }

@Injectable()
export class NodeService {
  private nodeListSubject: Subject<any> = new Subject()
  nodeListObservable = this.nodeListSubject.asObservable()
  nodeList: { closed: NodeDetail[], opened: NodeDetail[], all: NodeDetail[] } = { opened: [], closed: [], all: [] }
  constructor(
    private appService: AppService,
    private api: Api
  ) {
  }
  async getNodeList() {
    const res = await this.api.getNodeList({ magic: this.appService.getChainInfo().magic })
    this.nodeList.closed = res.data[NODE_LIST_TYPE.CLOSED] || []
    this.nodeList.opened = [].concat(
      res.data[NODE_LIST_TYPE.RUN_AND_HAVE_DELEGATES] || [],
      res.data[NODE_LIST_TYPE.RUN_AND_HAVE_NOT_DELEGATES_HAVE_IDENTITY] || [],
      res.data[NODE_LIST_TYPE.RUN_AND_HAVE_NOT_DELEGATES_HAVE_NOT_IDENTITY] || [],
    )
    this.nodeList.all = [].concat(this.nodeList.closed, this.nodeList.opened)
    return this.nodeList
  }
}
