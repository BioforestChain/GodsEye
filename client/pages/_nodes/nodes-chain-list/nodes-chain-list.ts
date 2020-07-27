import { Component, OnInit } from '@angular/core'

import './nodes-chain-list.scss'
import { Api } from '@app/app.api'
import { Router } from '@angular/router'
import { SnackBar } from '@helpers/snackbar'

@Component({
  selector: 'nodes-chain-list',
  templateUrl: 'nodes-chain-list.html',
})
export class NodesChainList implements OnInit {
  public list: { magic: string, createdAt: string, bnid: string }[]
  server={
    name:'服务器1',ip:'1.1.1.1:1111',chainCount:12330,userCount:24,managerCount:2
  }
  constructor(private api: Api, private snackBar: SnackBar) {
  }
  getStatIconSuffix(s:any){
    return ''
  }
  async ngOnInit() {
    // const res = await this.api.getChainList({ limit: 50, offset: 0 })
    // this.list = res
    this.list = [
      { magic: '1EFHXCdf467JSKL1', createdAt: '2020-07-21T07:23:24.968Z', bnid: 'test' },
      { magic: '1EFHXCdf467JSKL1', createdAt: '2020-07-21T07:23:24.968Z', bnid: 'test' },
      { magic: '1EFHXCdf467JSKL1', createdAt: '2020-07-21T07:23:24.968Z', bnid: 'test' },
      { magic: '1EFHXCdf467JSKL1', createdAt: '2020-07-21T07:23:24.968Z', bnid: 'test' },
      { magic: '1EFHXCdf467JSKL1', createdAt: '2020-07-21T07:23:24.968Z', bnid: 'test' },
      { magic: '1EFHXCdf467JSKL1', createdAt: '2020-07-21T07:23:24.968Z', bnid: 'test' },
      { magic: '1EFHXCdf467JSKL1', createdAt: '2020-07-21T07:23:24.968Z', bnid: 'test' },
      { magic: '1EFHXCdf467JSKL1', createdAt: '2020-07-21T07:23:24.968Z', bnid: 'test' },
    ]
  }
  goDetail(magic) {
    console.log(magic)
    this.snackBar.open('Coming soon', 'error')
  }
}
