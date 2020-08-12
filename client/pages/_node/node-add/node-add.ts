import { Component, ViewChild } from '@angular/core'

import { IonContent } from '@ionic/angular'

import './node-add.scss'
import { AddNodeEvents } from '../components/add-node/add-node'
import { Location } from '@angular/common'

@Component({
  selector: 'node-add',
  templateUrl: 'node-add.html',
})
export class NodeAdd {
  constructor(private location: Location) {}
  @ViewChild('contentRef') contentRef: IonContent
  pageStatus: 'input' | 'result' = 'input'
  mode: 'batch' | 'single' = 'batch'
  result = {
    successCount: 0,
    failedCount: 0,
  }
  goBack() {
    this.location.back()
  }
  handleAddNodeComplete(res: any) {
    this.result.successCount = res.data['0'].length
    this.result.failedCount = res.data['1'].length + res.data['2'].length
    this.pageStatus = 'result'
  }
}
