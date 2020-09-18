import { Component, ViewChild } from '@angular/core'
import './node-da-query-reward.scss'
import { LoadingController, NavController, ViewWillEnter, ViewWillLeave } from '@ionic/angular'
import { FormControl, FormGroup, FormGroupDirective, Validators } from '@angular/forms'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { Api } from '@app/app.api'
import { SnackBar } from '@helpers/snackbar'
import { AppService } from '@app/app.service'
import { NodeService } from '@pages/_node/node.service'
import { Confirm } from '@helpers/confirm'
import { AmountEulerPipe } from '@pipes/amount-euler/amount-euler'
import * as ExportExcel from 'js-export-excel'

@Component({
  selector: 'node-da-query-reward',
  templateUrl: 'node-da-query-reward.html',
})
export class NodeDaQueryReward implements ViewWillEnter, ViewWillLeave {
  @ViewChild(FormGroupDirective) formDirective
  form = new FormGroup({
    address: new FormControl('', [Validators.required]),
    startHeight: new FormControl(),
    endHeight: new FormControl(),
    rewards: new FormControl(1),
  })
  step: 1 | 2 = 1
  data
  dataSource
  displayColumn
  constructor(
    private api: Api,
    private snackBar: SnackBar,
    private nav: NavController,
    private nodeService: NodeService,
    private confirm: Confirm,
    private appService: AppService,
    private loadingController: LoadingController
  ) {
  }
  magic = this.appService.getChainInfo().magic
  get RangeError() {
    const { startHeight, endHeight } = this.form.value
    if (!startHeight || !endHeight) return false
    return startHeight > endHeight
  }
  @asyncLoadingGenerator()
  ionViewWillEnter() {
  }
  ionViewWillLeave() {
  }
  @asyncLoadingGenerator()
  exportExcel() {
    const excel = new ExportExcel({
      filename: '奖励明细',
      datas: [{
        sheetData: this.data,
        sheetFilter: this.dataSource.map(item => item.index)
      }]
    })
    excel.saveExcel()
  }
  transposition() {
    // 在这里处理数据，处理成网页上直接展示的；index为表名，aa为字段名
    this.data.forEach(item => {
      item.forgeAward = AmountEulerPipe.transform(item.forgeAward)
      item.voteAward = AmountEulerPipe.transform(item.voteAward)
    })
    this.dataSource = [
      { index: '地址', aa: 'address' },
      { index: '高度', aa: 'height'  },
      { index: '投票收益', aa: 'voteAward'  },
      { index: '打块收益', aa: 'forgeAward'  },
    ]
    this.displayColumn = ['index']

    this.data.forEach((item, index) => {
      this.displayColumn.push((index + 1).toString())
      this.dataSource.forEach((item2, index2) => {
        this.dataSource[index2][index + 1] = item[this.dataSource[index2]['aa']]
      })
    })
  }
  @asyncLoadingGenerator()
  async submit() {
    if (this.form.status === 'INVALID' || this.RangeError) return
    const value = this.form.value
    const res = await this.api.daAwardDetail({ magic: this.magic, ...value })
    if (res.code === 0) {
      this.data = res.data
      this.transposition()
      this.step = 2
    } else {
      this.snackBar.error(`r_${res.code}`)
    }
  }
  back() {
    if (this.step === 2) {
      this.step = 1
    } else {
      this.nav.back()
    }
  }
}
