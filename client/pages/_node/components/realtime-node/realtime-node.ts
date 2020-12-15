import { Component, Input } from '@angular/core'

import './realtime-node.scss'
@Component({
  selector: 'realtime-node',
  templateUrl: 'realtime-node.html',
})
export class RealtimeNode {
  @Input('list') list = []
  constructor() {}
  ngOnInit() {}
  calculatePercentage(a, b) {
    return ((a / b) * 100).toFixed(2)
  }
}
