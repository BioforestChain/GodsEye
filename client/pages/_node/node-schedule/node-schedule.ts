import { Component } from '@angular/core'
import './node-schedule.scss'
import { ViewWillEnter, LoadingController, ViewWillLeave, NavController } from '@ionic/angular'
import { Api } from '@app/app.api'
import { ActivatedRoute } from '@angular/router'
import { SnackBar } from '@helpers/snackbar'
import { AppService, ChainInfo } from '@app/app.service'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { Confirm } from '@helpers/confirm'
import { NodeService } from '@pages/_node/node.service'

@Component({
  selector: 'node-schedule',
  templateUrl: 'node-schedule.html',
})
export class NodeSchedule implements ViewWillEnter, ViewWillLeave {

  chainInfo: ChainInfo = this.appService.getChainInfo()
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
  scheduledTaskList=[]
  loading = false
  ionViewWillEnter() {
    this.reload()
  }

  ionViewWillLeave() {
  }
  
  async reload(event?) {
    this.loading = true
    try {
      const res = await this.api.getScheduledTask({ gensisBlockSignature: this.chainInfo.gensisBlockSignature })
      if (res.code === 0) {
        this.scheduledTaskList = res.data
      } else {
        this.snackBar.error(`r_${res.code}`)
        this.nav.back()
      }
    } finally {
      this.loading = false
      if (event) event.target.complete()
    }
  }

  getStatusName(task) {
    switch (task.status) {
      case 0: return `进行中 ${task.finishCount}/${task.totalCount}`;
      case 1: return `已终止 ${task.finishCount}/${task.totalCount}`;
      case 2: return `已完成 ${task.finishCount}/${task.totalCount}`;
      default: return '未知'
    }
  }
  deleteOrStopSchedule(content, groupId) {
    const sub = this.confirm.open({
      type: 'regular',
      content: `确定要${content}？`,
      btn1: 'cancel',
      btn2: 'confirm',
      // highlight
    }).afterClosed().subscribe(async res => {
      sub.unsubscribe()
      if (res) this.doDeleteOrStopSchedule(groupId)
    })
  }
  async doDeleteOrStopSchedule(groupId: string) {
    this.loading = true
    // 后台判断删除或终止
    let res;
    try {
       res = await this.api.stopScheduledTask({ gensisBlockSignature: this.chainInfo.gensisBlockSignature, groupId })
    } catch {
      this.loading = false
    }
    this.loading = false
    if (res.code === 0) {
      this.snackBar.success(`操作成功`)
      this.reload()
    } else {
      this.snackBar.error(`r_${res.code}`)
    }
  }
}
