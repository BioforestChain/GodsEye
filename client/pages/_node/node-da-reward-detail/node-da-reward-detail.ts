import { Component, ViewChild } from '@angular/core'
import './node-da-reward-detail.scss'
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
  selector: 'node-da-reward-detail',
  templateUrl: 'node-da-reward-detail.html',
})
export class NodeDaRewardDetail implements ViewWillEnter, ViewWillLeave {
  @ViewChild(FormGroupDirective) formDirective
  form = new FormGroup({
    startRound: new FormControl(),
    endRound: new FormControl(),
  })
  step: 1 | 2 = 1
  data
  dataSource
  displayColumn
  displayColumn2
  viewType: 1 | 2 = 2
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
    const { startRound, endRound } = this.form.value
    if (!startRound || !endRound) return false
    return startRound > endRound
  }
  @asyncLoadingGenerator()
  ionViewWillEnter() {
  }
  ionViewWillLeave() {
  }
  @asyncLoadingGenerator()
  exportExcel() {
    const excel = new ExportExcel({
      filename: '查询奖励',
      datas: [{
        sheetData: this.data,
        sheetFilter: this.dataSource.map(item => item.index)
      }]
    })
    excel.saveExcel()
  }
  // {
  //   address: 'b6voys2xWztv2qwjLRUvGpscogEZrdoBx',
  //   addressType: 1,
  //   voteAward: '51456453131',
  //   forgeAward: '2145524154',
  //   assets: { BFT: '54534168486354', NBB: '1256423168474' },
  // }
  transposition() {
    // 在这里处理数据，处理成网页上直接展示的；index为表名，aa为字段名
    this.data.forEach(item => {
      item.forgeAward = AmountEulerPipe.transform(item.forgeAward)
      item.voteAward = AmountEulerPipe.transform(item.voteAward)
      item.assets = AmountEulerPipe.transform(item.assets.BFT)
    })
    this.dataSource = [
      { index: '地址', aa: 'address' },
      { index: '地址类型', aa: 'addressType' },
      { index: '锻造区块奖励', aa: 'forgeAward' },
      { index: '投票收益奖励', aa: 'voteAward' },
      { index: '终止高度的最终权益值', aa: 'assets' },
    ]
    this.displayColumn = ['index']
    this.displayColumn2 = this.dataSource.map(item => item.aa)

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
    const res = await this.api.daAward({ magic: this.magic, ...value })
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
