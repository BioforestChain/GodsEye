import { AfterViewInit, Component, ElementRef, ViewChild } from '@angular/core'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { Api } from '@app/app.api'
import { SnackBar } from '@helpers/snackbar'
import { AppService } from '@app/app.service'
import { LoadingController, NavController, ViewWillEnter } from '@ionic/angular'
import { NodeService } from '@pages/_node/node.service'
import { Confirm } from '@helpers/confirm'
import { DatePipe, formatDate } from '@angular/common'
import './node-stat-alert.scss'
import { ActivatedRoute } from '@angular/router'
type AlertTypes = 'memory' | 'disk' | 'cpu' | 'missed-block'
@Component({
  selector: 'node-stat-alert',
  templateUrl: 'node-stat-alert.html',
})
export class NodeStatAlert implements ViewWillEnter {
  constructor(private route: ActivatedRoute) {}
  viewIndex = 0
  changeViewIndexTo(i: number) {
    this.viewIndex = i
  }
  _alertType: AlertTypes = 'memory'
  _alertTypeList = {
    memory: '内存',
    disk: '磁盘',
    cpu: 'CPU',
    missedBlock: '掉块',
  }
  nodeList = [
    {
      name: '222',
      host: '192.168.110.215',
    },
    {
        name: '2232',
        host: '192.168.10.215',
      },
  ]
  get alertType() {
    return this._alertTypeList[this._alertType]
  }
  ionViewWillEnter() {
    this._alertType = this.route.snapshot.paramMap.get('type') as AlertTypes
  }
}
