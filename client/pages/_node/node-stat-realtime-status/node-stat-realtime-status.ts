import { AfterViewInit, Component, ElementRef, ViewChild } from '@angular/core'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { Api } from '@app/app.api'
import { SnackBar } from '@helpers/snackbar'
import { AppService } from '@app/app.service'
import { LoadingController, NavController } from '@ionic/angular'
import { NodeService } from '@pages/_node/node.service'
import { Confirm } from '@helpers/confirm'
import { DatePipe, formatDate } from '@angular/common'
import './node-stat-realtime-status.scss'
@Component({
  selector: 'node-stat-realtime-status',
  templateUrl: 'node-stat-realtime-status.html',
})
export class NodeStatRealtimeStatus {
  viewIndex = 0
  changeViewIndexTo(i: number) {
    this.viewIndex = i
  }
  get count() {
    return {
      running: 2,
      closed: 5,
      connecting: 8,
    }
  }
}
