import { Component, HostBinding, OnInit } from '@angular/core'
import { slideInOutAnimation } from '@helpers/animations'
@Component({
  selector: 'server',
  template: `
    <ion-router-outlet></ion-router-outlet>
  `,
})
export class ServerComponents implements OnInit {
  constructor() {}
  async ngOnInit() {}
}
