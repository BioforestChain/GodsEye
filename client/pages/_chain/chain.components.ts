import { Component, HostBinding, OnInit } from '@angular/core'
import { slideInOutAnimation } from '@helpers/animations'
@Component({
  selector: 'chain',
  template: `
    <ion-router-outlet></ion-router-outlet>
  `,
})
export class ChainComponents implements OnInit {
  constructor() {}
  async ngOnInit() {}
}
