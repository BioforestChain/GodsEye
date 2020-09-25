import { Component, ViewChild } from '@angular/core'
import './node-da-query-reward.scss'
import { LoadingController, NavController, ViewWillEnter, ViewWillLeave } from '@ionic/angular'
import { FormControl, FormGroup, FormGroupDirective, Validators } from '@angular/forms'
import { asyncLoadingGenerator, DAForm } from '@helpers/decorators'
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
@DAForm({ fileName: '查询奖励' })
export class NodeDaQueryReward implements ViewWillEnter, ViewWillLeave {
  @ViewChild(FormGroupDirective) formDirective
  form = new FormGroup({
    address: new FormControl('', [Validators.required,Validators.pattern(/^[a-zA-Z0-9]+$/)]),
    startHeight: new FormControl('',[Validators.min(1)]),
    endHeight: new FormControl(),
    rewards: new FormControl(1),
  })
  step: 1 | 2 = 1
  data
  dataSource
  displayColumn
  displayColumn2
  viewType: 1 | 2 = 2
  maxHeight
  constructor(
    private api: Api,
    private snackBar: SnackBar,
    private nav: NavController,
    private nodeService: NodeService,
    private confirm: Confirm,
    private appService: AppService,
    private loadingController: LoadingController
  ) {}
  magic = this.appService.getChainInfo().magic
  get RangeError() {
    const { startHeight, endHeight } = this.form.value
    if (!startHeight || !endHeight) return false
    return startHeight > endHeight
  }
  @asyncLoadingGenerator()
  async ionViewWillEnter() {
    const heightRes = await this.api.daGetChainHeight({ magic: this.magic })
    if (!heightRes.data) this.nav.back()
    this.maxHeight = heightRes.data
  }
  ionViewWillLeave() {}
  @asyncLoadingGenerator()
  exportExcel() {}
  transposition() {
    // 在这里处理数据，处理成网页上直接展示的；index为表名，aa为字段名
    this.data.forEach(item => {
      item.forgeAward = AmountEulerPipe.transform(item.forgeAward)
      item.voteAward = AmountEulerPipe.transform(item.voteAward)
    })
    this.dataSource = [
      { index: '地址', aa: 'address' },
      { index: '高度', aa: 'height' },
      { index: '投票收益', aa: 'voteAward' },
      { index: '打块收益', aa: 'forgeAward' },
    ]
    this.displayColumn = ['index']
    this.displayColumn2 = this.dataSource.map(item => item.aa)
  }
  @asyncLoadingGenerator()
  async submit() {
    if (this.form.status === 'INVALID' || this.RangeError) return
    const value = this.form.value
    const params = { magic: this.magic, ...value }
    if (!params.startHeight) params.startHeight = 0
    if (!params.endHeight) params.endHeight = this.maxHeight
    const res = await this.api.daAwardDetail(params)
    if (res.code === 0) {
      this.data = res.data.results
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
