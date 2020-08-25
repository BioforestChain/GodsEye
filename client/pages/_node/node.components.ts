import { Component, HostBinding, OnInit } from '@angular/core'

import './node.components.scss'
import { NodeService } from '@pages/_node/node.service'
import { ViewWillEnter } from '@ionic/angular'

@Component({
  selector: 'node',
  template: `
    <ion-router-outlet></ion-router-outlet>
  `,
})
export class NodeComponents implements ViewWillEnter, OnInit {

  constructor(private nodeService: NodeService) {
  }
  ionViewWillEnter() {
  }
  ngOnInit() {
    this.nodeService.updateNodeList()
  }
}
