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
  calculatePercentage(free, total) {
    return (((total - free) / total) * 100).toFixed(2)
  }
  getMemoryUsed(x) {
    return x.systemStatus.memStatus.totalmem - x.systemStatus.memStatus.freeMem
  }
  getMemoryPercentage(x) {
    const { freeMem, totalmem } = x.systemStatus.memStatus
    return this.calculatePercentage(freeMem, totalmem)
  }
  getDiskUsed(x) {
    return x.systemStatus.diskSpace.size - x.systemStatus.diskSpace.free
  }
  getDiskPercentage(x) {
    const { free, size } = x.systemStatus.diskSpace
    return this.calculatePercentage(free, size)
  }
  getCpuUsage(x) {
    return (x.systemStatus.cpuUsage * 100).toFixed(2)
  }
}
