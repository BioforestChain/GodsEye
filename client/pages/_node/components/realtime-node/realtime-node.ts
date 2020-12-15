import { Component, Input } from '@angular/core'

@Component({
  selector: 'realtime-node',
  templateUrl: 'realtime-node.html',
})
export class RealtimeNode {
  @Input('list') list = []
  constructor() {}
  ngOnInit() {}
}
