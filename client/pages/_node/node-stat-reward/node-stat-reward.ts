import { Component } from '@angular/core'

import './node-stat-reward.scss'
import { AnimationDuration } from '@helpers/constants'
@Component({
  selector: 'node-stat-reward',
  templateUrl: 'node-stat-reward.html',
})
export class NodeStatReward {
  animationDuration = AnimationDuration

  viewIndex = 0
  nodeRewardList = [
    [{ host: '192.168.10.158', reward: '2135489', name: '节点1' }],
    [{ host: '192.168.10.159', reward: '2135489', name: '节点2' }],
    [{ host: '192.168.10.160', reward: '2135489', name: '节点3' }],
  ]
  titleList = ['昨日','近一月','近6月']
  rewardTotalList = [165416,193168,6184738349]
  
  
  changeViewIndexTo(i: number) {
    this.viewIndex = i
  }
}
