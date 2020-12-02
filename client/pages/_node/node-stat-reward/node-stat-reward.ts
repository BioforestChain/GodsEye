import { AfterViewInit, Component, ElementRef, ViewChild } from '@angular/core'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { Api } from '@app/app.api'
import { SnackBar } from '@helpers/snackbar'
import { AppService } from '@app/app.service'
import { LoadingController, NavController } from '@ionic/angular'
import { NodeService } from '@pages/_node/node.service'
import { Confirm } from '@helpers/confirm'
import { DatePipe, formatDate } from '@angular/common'
import './node-stat-reward.scss'
@Component({
  selector: 'node-stat-reward',
  templateUrl: 'node-stat-reward.html',
})
export class NodeStatReward {
  viewIndex = 0
  nodeRewardList = [
    [{ host: '192.168.10.158', reward: '2135489', name: '节点1' }],
    [{ host: '192.168.10.159', reward: '2135489', name: '节点2' }],
    [{ host: '192.168.10.160', reward: '2135489', name: '节点3' }],
  ]
  titleList = ['昨日','近一月','近6月']
  rewardTotalList = [165416,193168,6184738349]
  
  
  changeViewIndexTo(i: number) {
    this.viewIndex = i
  }
}
