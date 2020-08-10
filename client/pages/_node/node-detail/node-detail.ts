import { Component, ViewChild, Input } from '@angular/core'
import './node-detail.scss'

export class NodeDetailItem {
  @Input() text: string
  @Input() desc: string
}

@Component({
  selector: 'node-detail',
  templateUrl: 'node-detail.html',
})
export class NodeDetail {
  get delayStatus() {
    if (this.node.delay < 55) {
      return 'low'
    } else {
      return 'high'
    }
  }
  node = {
    ip: '11.11.11.11',
    port: 2154,
    income: 86.012457,
    delay: 55,
    height: 325874,
    version: 'V1.0.0',
    createTime: '2020.06.20',
    updateTime: '2020.06.21',
    secrets: [
      { name: '张三', address: 'a3ser4q63wr54a64d5f6asd4f6' },
      { name: '李四', address: 'aw523445wq4rfs35df4aea2se7r' },
    ],
  }
}
