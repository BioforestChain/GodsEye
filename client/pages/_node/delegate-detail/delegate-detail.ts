import { Component, ViewChild, Input } from '@angular/core'
import './delegate-detail.scss'

@Component({
  selector: 'delegate-detail',
  templateUrl: 'delegate-detail.html',
})
export class DelegateDetail {
  get balance() {
    if (!this.delegate) {
      return 0
    }
    const b = this.delegate.balance.toString()
    const seg = []
    for (let i = b.length; i > 0; i -= 3) {
      seg.push(b.substr(i - 3 > 0 ? i - 3 : 0, i > 3 ? 3 : i))
    }
    return seg.reverse().join(',')
  }
  delegate = {
    serverName:'df',
    ip: '11.11.11.11',
    port: 2154,
    income: 86,
    balance: 321746545987,
    currentHeight: 354,
    blockCount: 325874,
    addressName: 'V1.0.0',
    joinTime: '2020.06.20',
  }
}
