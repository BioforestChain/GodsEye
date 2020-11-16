import { Component, OnInit } from '@angular/core'

@Component({
  selector: 'tabs',
  template: `
    <ion-router-outlet></ion-router-outlet>
  `,
})
export class LoginComponents implements OnInit {
  constructor() {}
  async ngOnInit() {}
}
