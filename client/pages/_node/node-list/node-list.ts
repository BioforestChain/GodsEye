import { Component, ViewChild } from '@angular/core'
import { Observable, Observer } from 'rxjs'
import './node-list.scss'
import { ViewWillEnter } from '@ionic/angular'
import { debounceTime } from 'rxjs/operators'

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
export class NodeList implements ViewWillEnter {
  @ViewChild('header') header
  @ViewChild('scrollContent') scrollContent
  @ViewChild('stickyMenu') stickyMenu
  @ViewChild('menu') menu
  @ViewChild('listHeader') listHeader
  @ViewChild('listBody') listBody
  showStickMenu = false
  fixListHeader = false
  nodeList
  nodeListActive: 1 | 2 | 3 = 1
  constructor() {
    this.nodeList = new Observable((observer: Observer<List[]>) => {
      setTimeout(() => {
        observer.next([
          {
            ip: '192.168.110.198:3000',
            address: 'bxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
            configType: 1,
            height: 9999,
            equity: 123456789123,
            ping: 55,
            status: 1
          },
        ])
      })
    })
  }
  ionViewWillEnter() {
    // this.ionContent.ionScroll.subscribe(res => {
    //   debugger
    // })
    this.scrollContent.ionScroll.pipe(debounceTime(10)).subscribe(res => {
      console.log(res)
      const menuRect = this.menu.nativeElement.getBoundingClientRect()
      const headerHeight = this.header.el.offsetHeight
      console.log(headerHeight)
      if (menuRect.top + menuRect.height <= headerHeight) {
        this.showStickMenu = true
      } else {
        this.showStickMenu = false
      }
      const listHeaderRect = this.listHeader.nativeElement.getBoundingClientRect()
      const listBody = this.listBody.nativeElement.getBoundingClientRect()
      console.log(listHeaderRect)
      if (this.fixListHeader === true) {
        if (listBody.top + listHeaderRect.height > headerHeight) {
          this.fixListHeader = false
        }
      } else {
        if (listHeaderRect.top <= headerHeight) {
          this.fixListHeader = true
        }
      }

      console.log(menuRect)
    })
  }
  contentScrolling(event) {
    console.log(event)
  }
}
