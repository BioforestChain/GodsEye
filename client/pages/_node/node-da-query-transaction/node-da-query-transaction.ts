import { Component, ViewChild } from '@angular/core'
import './node-da-query-transaction.scss'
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
import { TRANSACTION_TYPES } from '@helpers/constants'
import { FanyiPipe } from '@pipes/fanyi/fanyi'

@Component({
  selector: 'node-da-query-transaction',
  templateUrl: 'node-da-query-transaction.html',
})
export class NodeDaQueryTransaction implements ViewWillEnter, ViewWillLeave {
  transactionTypes = TRANSACTION_TYPES
  @ViewChild(FormGroupDirective) formDirective
  form = new FormGroup({
    senderId: new FormControl(),
    recipientId: new FormControl(),
    signature: new FormControl(),
    type: new FormControl(),
    startHeight: new FormControl(),
    endHeight: new FormControl(),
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
      filename: '事件详情',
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
      item.type = FanyiPipe.transform(`TRANSACTION_TYPE_${item.type}`)
      item.changeAssets = AmountEulerPipe.transform(item.changeAssets.BFT)
      item.senderBalance = AmountEulerPipe.transform(item.forgeAward)
      item.recipientBalance = AmountEulerPipe.transform(item.voteAward)
    })
    this.dataSource = [
      { index: '高度', aa: 'height' },
      { index: '类型', aa: 'type' },
      { index: '发起者', aa: 'senderId' },
      { index: '接收者', aa: 'recipientId' },
      { index: '发生金额', aa: 'changeAssets' },
      { index: '发起者余额', aa: 'senderBalance' },
      { index: '接收者余额', aa: 'recipientBalance' },
    ]
    this.displayColumn = ['index']

    this.data.forEach((item, index) => {
      this.displayColumn.push((index + 1).toString())
      this.dataSource.forEach((item2, index2) => {
        this.dataSource[index2][index + 1] = item[this.dataSource[index2]['aa']]
      })
    })
  }
  // {
  //   height: i,
  //   type: 'AST-01',
  //   senderId: 'b6voys2xWztv2qwjLRUvGpscogEZrdoBx',
  //   recipientId: 'b6voys2xWztv2qwjLRUvGpscogEZrdoBx',
  //   changeAssets: { BFT: '5164533', NBB: '545468' },
  //   senderBalance: '155454654',
  //   recipientBalance: '56456465',
  // }
  @asyncLoadingGenerator()
  async submit() {
    if (this.form.status === 'INVALID' || this.RangeError) return
    const value = this.form.value
    const res = await this.api.daQueryTransaction({ magic: this.magic, ...value })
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
