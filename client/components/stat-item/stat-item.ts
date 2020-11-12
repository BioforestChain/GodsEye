import { Component, Input } from '@angular/core'

import './stat-item.scss'

@Component({
  selector: 'stat-item',
  templateUrl: 'stat-item.html',
})
export class StatItem {
  @Input() public icon: string
  @Input() public className:string
  @Input() public count: number
  @Input() public name: string

  constructor() {}
}
