import { Component, ViewChild } from '@angular/core'

import { IonContent } from '@ionic/angular'

import './node-add.scss'
import { AddNodeEvents } from '../components/add-node/add-node'

@Component({
  selector: 'node-add',
  templateUrl: 'node-add.html',
})
export class NodeAdd {
  @ViewChild('contentRef') contentRef: IonContent
  mode: 'batch' | 'single' = 'batch'

  handleEvent(event: AddNodeEvents) {
    if (event === 'secretKeyAdded') {
      // this.contentRef.scrollToBottom(500)
    }
  }
}
