import { Component, HostBinding, OnInit } from '@angular/core'
import { slideInOutAnimation } from '@helpers/animations'
@Component({
  selector: 'node',
  template: `
    <ion-router-outlet></ion-router-outlet>
  `,
  animations: [slideInOutAnimation]
})
export class NodeComponents implements OnInit{
  @HostBinding('@routeAnimation') routeAnimation = true

  constructor() {
  }
  async ngOnInit() {

  }
}
