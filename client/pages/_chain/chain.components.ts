import { Component, OnInit } from '@angular/core'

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
