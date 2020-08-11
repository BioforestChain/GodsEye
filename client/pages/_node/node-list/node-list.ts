import { AfterViewInit, Component, OnDestroy, OnInit, ViewChild } from '@angular/core'
import './node-list.scss'
import { ViewWillEnter } from '@ionic/angular'
import { debounceTime } from 'rxjs/operators'
import { Subscription } from 'rxjs'
import { AppService } from '@app/app.service'
import { Api } from '@app/app.api'
import { NODE_LIST_TYPE } from '@helpers/constants'

interface NodeDetail { [NODE_LIST_TYPE: string]: { createAt: string, delegates: string[], hostname: string, name: string, port: number, updateAt: string }[] }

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
  nodeListClosed: NodeDetail[]
  nodeListAll: NodeDetail[]
  nodeListActive: 1 | 2 | 3 = 1
  constructor(private api: Api, private appService: AppService) {
  }
  ngOnInit() {
  }
  async ionViewWillEnter() {
    const res = await this.api.getNodeList({ magic: this.appService.getChainInfo().magic })
    this.nodeListClosed = res.data[NODE_LIST_TYPE.CLOSED] || []
    this.nodeListAll = [].concat(
      res.data[NODE_LIST_TYPE.RUN_AND_HAVE_DELEGATES] || [],
      res.data[NODE_LIST_TYPE.RUN_AND_HAVE_NOT_DELEGATES_HAVE_IDENTITY] || [],
      res.data[NODE_LIST_TYPE.RUN_AND_HAVE_NOT_DELEGATES_HAVE_NOT_IDENTITY] || [],
    )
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
