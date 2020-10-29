import { Component, OnInit } from '@angular/core'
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
