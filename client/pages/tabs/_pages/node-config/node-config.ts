import { Component, HostBinding } from '@angular/core'
import './node-config.scss'
import { slideInOutAnimation } from '@helpers/animations'

@Component({
  selector: 'node-config',
  templateUrl: 'node-config.html',
  animations: [slideInOutAnimation]
})
export class NodeConfig {
  @HostBinding('@routeAnimation') routeAnimation = true
  constructor(
  ) {
  }
}
