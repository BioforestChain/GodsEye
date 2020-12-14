import './node-stat-reward.scss'
import { AnimationDuration } from '@helpers/constants'
import { AfterViewInit, Component, ElementRef, ViewChild } from '@angular/core'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { Api } from '@app/app.api'
import { SnackBar } from '@helpers/snackbar'
import { AppService } from '@app/app.service'
import { LoadingController, NavController } from '@ionic/angular'
import { NodeStatService } from '@pages/_node/node-stat.service'
import { Confirm } from '@helpers/confirm'
import { DatePipe, formatDate } from '@angular/common'
import './node-stat-reward.scss'
import { getTimeAgo } from '@helpers/utils'
import { of } from 'rxjs'
import { map } from 'rxjs/operators'
@Component({
  selector: 'node-stat-reward',
  templateUrl: 'node-stat-reward.html',
})
export class NodeStatReward {
  animationDuration = AnimationDuration

  viewIndex = 0
  @ViewChild('default') defaultView
  @ViewChild('search') searchView
  isSearching = false
  get activeTemplateOutlet() {
    return this.isSearching ? this.searchView : this.defaultView
  }
  constructor(private nodeStatService: NodeStatService) {}
  nodeRewardList = [
    this.nodeStatService.getRewardsList(getTimeAgo(1, 'day')),
    this.nodeStatService.getRewardsList(getTimeAgo(1, 'month')),
    this.nodeStatService.getRewardsList(getTimeAgo(6, 'month')),
  ]
  titleList = ['昨日', '近一月', '近6月']
  rewardTotalList = this.calculateRewardTotalList()
  calculateRewardTotalList() {
    return this.nodeRewardList.map((x) =>
      x.pipe(
        map((x) => {
          const rewards = x.map((x) => x.reward)
          return rewards.length > 0 ? rewards.reduce((acc, cur) => acc + cur) : 0
        })
      )
    )
  }

  changeViewIndexTo(i: number) {
    this.viewIndex = i
  }
  submitSearch(query: string) {
    switch (this.viewIndex) {
      case 0:
        {
          this.nodeRewardList[this.viewIndex] = this.nodeStatService.getRewardsList(getTimeAgo(1, 'day'), query)
        }
        break
      case 1:
        {
          this.nodeRewardList[this.viewIndex] = this.nodeStatService.getRewardsList(getTimeAgo(1, 'month'), query)
        }
        break
      case 2:
        {
          this.nodeRewardList[this.viewIndex] = this.nodeStatService.getRewardsList(getTimeAgo(6, 'month'), query)
        }
        break
    }
    this.rewardTotalList = this.calculateRewardTotalList()
    this.isSearching = false
  }
}
