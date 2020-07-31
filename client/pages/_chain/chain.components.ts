import { Component, HostBinding, OnInit } from '@angular/core'
import { slideInOutAnimation } from '@helpers/animations'
@Component({
  selector: 'chain',
  template: `
    <ion-router-outlet></ion-router-outlet>
  `,
  animations: [slideInOutAnimation]
})
export class ChainComponents implements OnInit{
  @HostBinding('@routeAnimation') routeAnimation = true

  constructor() {
  }
  async ngOnInit() {

  }
}
