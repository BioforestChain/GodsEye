import { AfterViewInit, Component, OnDestroy, OnInit, ViewChild } from '@angular/core'
import './node-list.scss'
import { ViewWillEnter, ViewWillLeave } from '@ionic/angular'
import { debounceTime, last, takeLast } from 'rxjs/operators'
import { Subscription } from 'rxjs'
import { AppService } from '@app/app.service'
import { Api } from '@app/app.api'
import { NODE_LIST_TYPE } from '@helpers/constants'
import { NodeService } from '@pages/_node/node.service'
import { Router } from '@angular/router'


@Component({
  selector: 'node-list',
  templateUrl: 'node-list.html',
})
export class NodeList implements OnInit, ViewWillEnter, ViewWillLeave, AfterViewInit, OnDestroy {
  @ViewChild('header') header
  @ViewChild('scrollContent') scrollContent
  @ViewChild('stickyMenu') stickyMenu
  @ViewChild('menu') menu
  @ViewChild('listHeader') listHeader
  @ViewChild('listBody') listBody
  showStickMenu = false
  fixListHeader = false
  nodeListClosed
  nodeListAll
  noIdentityCount=0
  noDelegateCount=0
  nodeListActive: 1 | 2 | 3 = 1
  scrollSub: Subscription
  nodeListSub: Subscription
  constructor(private api: Api, private appService: AppService, private router:Router, private nodeService: NodeService) {
  }
  ngOnInit() {
  }
  ionViewWillEnter() {
    this.nodeService.updateNodeList()
    this.nodeListSub = this.nodeService.nodeListObservable.subscribe(nodeList => {
      this.nodeListClosed = nodeList.closed
      this.nodeListAll = nodeList.all
      this.noIdentityCount = nodeList.noIdentity.length
      this.noDelegateCount = nodeList.noDelegate.length
    })
  }
  ionViewWillLeave() {
    if (this.nodeListSub) this.nodeListSub.unsubscribe()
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
  gotoDetail(item){
    this.appService.setNodeInfo(item)
    this.router.navigate(['node','detail',item.hostname])
  }
  ngOnDestroy() {
    if (this.scrollSub) this.scrollSub.unsubscribe()
  }

}
