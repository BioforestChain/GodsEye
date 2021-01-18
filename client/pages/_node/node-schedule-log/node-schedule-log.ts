import { Component } from '@angular/core'
import './node-schedule-log.scss'
import { ViewWillEnter, LoadingController, ViewWillLeave, NavController } from '@ionic/angular'
import { Api } from '@app/app.api'
import { ActivatedRoute } from '@angular/router'
import { SnackBar } from '@helpers/snackbar'
import { AppService, ChainInfo } from '@app/app.service'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { Confirm } from '@helpers/confirm'
import { NodeService } from '@pages/_node/node.service'
import { AnimationDuration } from '@helpers/constants'

@Component({
  selector: 'node-schedule-log',
  templateUrl: 'node-schedule-log.html',
})
export class NodeScheduleLog implements ViewWillEnter, ViewWillLeave {
  constructor(
    private api: Api,
    private route: ActivatedRoute,
    private nav: NavController,
    private snackBar: SnackBar,
    private confirm: Confirm,
    private appService: AppService,
    private nodeService: NodeService,
    private loadingController: LoadingController
  ) {}
  animationDuration = AnimationDuration
  selectedIndex: 0 | 1 | 2 = 0
  chainInfo: ChainInfo = this.appService.getChainInfo()
  groupId
  taskRecordList = []
  runningTaskRecordList = []
  successTaskRecordList = []
  failTaskRecordList = []
  loading = false
  ionViewWillEnter() {
    this.groupId = this.route.snapshot.paramMap.get('groupId')
    this.reload()
  }

  ionViewWillLeave() {
  }
  async reload(event?) {
    this.loading = true
    try {
      const res = await this.api.getScheduledTaskRecord({ gensisBlockSignature: this.chainInfo.gensisBlockSignature, groupId: this.groupId })
      if (res.code === 0) {
        this.taskRecordList = res.data
        this.runningTaskRecordList = this.taskRecordList.filter(item => item.status === 0 || !item.result)
        this.successTaskRecordList = this.taskRecordList.filter(item => item.result && item.result.success)
        this.failTaskRecordList = this.taskRecordList.filter(item => item.result && !item.result.success)
      } else {
        this.snackBar.error(`r_${res.code}`)
        this.nav.back()
      }
    } finally {
      this.loading = false
      if (event) event.target.complete()
    }
  }
}
