import { Component, Input, OnInit } from '@angular/core'

import './node-delay.scss'

@Component({
  selector: 'node-delay',
  templateUrl: 'node-delay.html',
})
export class NodeDelay {
  @Input() delay = 0
  get delayStatus() {
    const d = this.delay
    if (d < 500) return 'low'
    else if (d >= 500 && d < 3000) return 'medium'
    if (d > 300) return 'high'
    return 'low'
  }
  constructor() {}
}
