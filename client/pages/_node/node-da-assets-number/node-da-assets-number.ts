import { Component, ViewChild } from '@angular/core'
import './node-da-assets-number.scss'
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
  selector: 'node-da-assets-number',
  templateUrl: 'node-da-assets-number.html',
})
export class NodeDaAssetsNumber implements ViewWillEnter, ViewWillLeave {
  @ViewChild(FormGroupDirective) formDirective
  form = new FormGroup({
    address: new FormControl('', [Validators.required]),
    startHeight: new FormControl(),
    endHeight: new FormControl(),
  })
  step: 1 | 2 = 1
  data
  // {
  //   address: 'b6voys2xWztv2qwjLRUvGpscogEZrdoBx',
  //   height: i,
  //   assets: { BFT: '54534168486354', NBB: '1256423168474' },
  //   voteAward: '51456453131',
  //   forgeAward: '2145524154',
  //   isDelegate: false,
  //   accountStatus: 1,
  // }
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
      filename: '账户的最终权益值',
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
      item.changeAssets = AmountEulerPipe.transform(item.changeAssets.BFT)
      item.forgeAward = AmountEulerPipe.transform(item.forgeAward)
      item.voteAward = AmountEulerPipe.transform(item.voteAward)
      item.isDelegate = item.isDelegate ? '是' : '否'
      item.accountStatus = item.accountStatus === 0 ? '正常' : '冻结状态'
    })
    this.dataSource = [
      { index: '地址', aa: 'address' },
      { index: '高度', aa: 'height' },
      { index: '资产', aa: 'assets' },
      { index: '投票收益', aa: 'voteAward' },
      { index: '打块收益', aa: 'forgeAward' },
      { index: '受托人', aa: 'isDelegate' },
      { index: '用户状态', aa: 'accountStatus' },
    ]
    this.displayColumn = ['index']
    // -   accountStatus: 账户状态 0 为正常 1 为冻结状态
    // -   isDelegate: 是否为受托人 0 为普通账户 1 为受托人
    // -   isAcceptVote: 是否接收投票 0 为不接收 1 为接收投票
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
    const res = await this.api.daAssets({ magic: this.magic, ...value })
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
