import { Component, HostBinding, OnInit } from '@angular/core'
import { slideInOutAnimation } from '@helpers/animations'
@Component({
  selector: 'tabs',
  template: `
    <router-outlet></router-outlet>
  `,
  animations: [slideInOutAnimation]
})
export class LoginComponents implements OnInit{
  @HostBinding('@routeAnimation') routeAnimation = true

  constructor() {
  }
  async ngOnInit() {

  }
}
