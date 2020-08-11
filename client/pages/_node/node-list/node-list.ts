import { AfterViewInit, Component, OnDestroy, OnInit, ViewChild } from '@angular/core'
import { Observable, Observer } from 'rxjs'
import './node-list.scss'
import { ModalController, ViewWillEnter } from '@ionic/angular'
import { debounceTime } from 'rxjs/operators'
import { Subscription } from 'rxjs'
import { AppService } from '@app/app.service'
import { Api } from '@app/app.api'
import { NODE_LIST_TYPE } from '@helpers/constants'
import { mapp2pProtocolHelper } from '@helpers/mapp2p-protocol'
import { getHexFromArrayBuffer, parseHexToArrayBuffer } from '@bfchain/util-encoding-hex'
export interface List {
  ip: string,
  address: string,
  configType: number,
  height: number,
  equity: number,
  ping: number,
  status: number
}
@Component({
  selector: 'node-list',
  templateUrl: 'node-list.html',
})
export class NodeList implements OnInit, ViewWillEnter, AfterViewInit, OnDestroy {
  @ViewChild('header') header
  @ViewChild('scrollContent') scrollContent
  @ViewChild('stickyMenu') stickyMenu
  @ViewChild('menu') menu
  @ViewChild('listHeader') listHeader
  @ViewChild('listBody') listBody
  showStickMenu = false
  fixListHeader = false
  scrollSub: Subscription
  nodeList: { [NODE_LIST_TYPE: string]: { createAt: string, delegates: string[], hostname: string, name: string, port: number, updateAt: string }[] }
  nodeListActive: 1 | 2 | 3 = 1
  constructor(private api: Api, private appService: AppService) {
  }
  async ngOnInit() {
    // const a = await mapp2pProtocolHelper.encrypt('123456','111111')
    // console.log(a)
    // const s = await  mapp2pProtocolHelper.decrypt('123456', a)
    // console.log(s)
  }
  async ionViewWillEnter() {
    const res = await this.api.getNodeList({ magic: this.appService.getChainInfo().magic })
    this.nodeList = res.data
  }
  ngAfterViewInit() {
    this.scrollSub = this.scrollContent.ionScroll.pipe(debounceTime(10)).subscribe(() => {
      // console.log(res)
      const menuRect = this.menu.nativeElement.getBoundingClientRect()
      const headerHeight = this.header.el.offsetHeight
      // console.log(headerHeight)
      if (menuRect.top + menuRect.height <= headerHeight) {
        this.showStickMenu = true
      } else {
        this.showStickMenu = false
      }
      const listHeaderRect = this.listHeader.nativeElement.getBoundingClientRect()
      const listBody = this.listBody.nativeElement.getBoundingClientRect()
      // console.log(listHeaderRect)
      if (this.fixListHeader === true) {
        if (listBody.top + listHeaderRect.height > headerHeight) {
          this.fixListHeader = false
        }
      } else {
        if (listHeaderRect.top <= headerHeight) {
          this.fixListHeader = true
        }
      }
      // console.log(menuRect)
    })
  }
  toTop() {
    this.scrollContent.scrollToTop(200)
  }
  async addSecret() {

  }
  async bindSecret() {

  }
  ngOnDestroy() {
    if (this.scrollSub) this.scrollSub.unsubscribe()
  }

}
