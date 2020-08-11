import { Injectable, OnInit } from '@angular/core'
import { Subject } from 'rxjs'
import { AppService } from '@app/app.service'
import { Api } from '@app/app.api'

@Injectable()
export class NodeService implements OnInit {
  private nodeListSubject: Subject<any> = new Subject()
  nodeListObservable = this.nodeListSubject.asObservable()
  nodeList
  constructor(
    private appService: AppService,
    private api: Api
  ) {
  }
  ngOnInit() {

  }
  async getNodeList() {
    const res = await this.api.getNodeList({ magic: this.appService.getChainInfo().magic })
    this.nodeListSubject.next(res.data)
    this.nodeList = res.data
    return res.data
  }
}
