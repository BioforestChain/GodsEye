import { Component } from '@angular/core'
import { Observable, Observer } from 'rxjs'
import './node-list.scss'

export interface NodeList {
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
export class NodeAdd {
  nodeList
  constructor() {
    this.nodeList = new Observable((observer: Observer<NodeList[]>) => {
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
          }, {
            ip: '192.168.110.198:3000',
            address: 'bxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
            configType: 1,
            height: 9999,
            equity: 123456789123,
            ping: 55,
            status: 1
          }, {
            ip: '192.168.110.198:3000',
            address: 'bxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
            configType: 1,
            height: 9999,
            equity: 123456789123,
            ping: 55,
            status: 1
          }, {
            ip: '192.168.110.198:3000',
            address: 'bxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
            configType: 1,
            height: 9999,
            equity: 123456789123,
            ping: 55,
            status: 1
          }, {
            ip: '192.168.110.198:3000',
            address: 'bxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
            configType: 1,
            height: 9999,
            equity: 123456789123,
            ping: 55,
            status: 1
          }, {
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
}
