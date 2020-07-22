import { Component, HostBinding, OnInit } from '@angular/core'
import { slideInOutAnimation } from '@helpers/animations'
@Component({
  selector: 'tabs',
  template: `
    <ion-router-outlet></ion-router-outlet>
  `,
})
export class NodesComponents implements OnInit{
  constructor() {
  }
  async ngOnInit() {

  }
}
