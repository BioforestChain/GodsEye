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
import { fromEvent, Subscription } from 'rxjs'
import { PAGE_SIZE } from '@helpers/constants'
import { debounceTime } from 'rxjs/operators'
import { GetMinMaxScope, infiniteScroll } from '@helpers/utils'
import { Clipboard } from '@angular/cdk/clipboard'
import { ActivatedRoute } from '@angular/router'

@Component({
  selector: 'node-da-reward-detail',
  templateUrl: 'node-da-reward-detail.html',
})
export class NodeDaRewardDetail implements ViewWillEnter, ViewWillLeave {
  @ViewChild(FormGroupDirective) formDirective
  @ViewChild('tableContainer') tableContainer
  form = new FormGroup({
    startRound: new FormControl('', [Validators.min(1), Validators.pattern(/^[0-9]+$/)]),
    endRound: new FormControl('', [Validators.min(1), Validators.pattern(/^[0-9]+$/)]),
  })
  getMinMaxScope = GetMinMaxScope;
  step: 1 | 2 = 1
  data = []
  dataSource
  displayColumn
  displayColumn2
  viewType: 1 | 2 = 2
  maxHeight
  sub: Subscription
  isLocalDB: boolean
  loading = false

  constructor(
    private api: Api,
    private snackBar: SnackBar,
    private nav: NavController,
    private nodeService: NodeService,
    private confirm: Confirm,
    private route: ActivatedRoute,
    private appService: AppService,
    private clipboard: Clipboard,
    private loadingController: LoadingController
  ) {}
  gensisBlockSignature = this.appService.getChainInfo().gensisBlockSignature
  pages = {
    offset: 0,
    limit: PAGE_SIZE,
    count: -1,
  }
  get RangeError() {
    const { startRound, endRound } = this.form.value
    if (!startRound || !endRound) return false
    return startRound > endRound
  }
  
  async ionViewWillEnter() {
    this.loading = true
    this.isLocalDB = this.route.snapshot.paramMap.get('type') === 'localDB'
    const heightRes = await this.api.daGetChainHeight({ gensisBlockSignature: this.gensisBlockSignature, localDB: this.isLocalDB })
    this.loading = false
    if (!heightRes.data) this.nav.back()
    this.maxHeight = heightRes.data
    this.sub = fromEvent(this.tableContainer.nativeElement, 'scroll')
      .pipe(debounceTime(200))
      .subscribe(event => {
        infiniteScroll(event, this.viewType, this.pages, this.submit.bind(this))
      })
  }
  ionViewWillLeave() {
    if (this.sub) this.sub.unsubscribe()
  }
  exportId
  
  async exportExcel() {
    this.loading = true
    await this.nodeService.exportExcel(this.exportId, this.dataSource, '奖励明细.xlsx')
    this.loading = false
  }
  writeToClipboard(field, text) {
    if (!['address'].includes(field)) {
      return
    }
    this.clipboard.copy(text)
    this.snackBar.success('已复制')
  }
  // {
  //   address: 'b6voys2xWztv2qwjLRUvGpscogEZrdoBx',
  //   addressType: 1,
  //   voteAward: '51456453131',
  //   forgeAward: '2145524154',
  //   assets: { BFT: '54534168486354', NBB: '1256423168474' },
  // }
  transposition(result) {
    // 在这里处理数据，处理成网页上直接展示的；index为表名，aa为字段名
    this.data = [].concat(this.data, this.nodeService.daTableDataTransfer(result))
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
  
  async submit() {
    if (this.form.status === 'INVALID' || this.RangeError) return
    this.loading = true
    const value = this.form.value
    const params = { gensisBlockSignature: this.gensisBlockSignature, localDB: this.isLocalDB, ...value, ...this.pages }
    if (!params.startRound) params.startRound = 1
    const maxRound = Math.ceil(this.maxHeight / 57)
    if (!params.endRound || params.endRound > maxRound) params.endRound = maxRound
    const res = await this.api.daAward(params)
    this.loading = false
    if (res.code === 0) {
      this.pages.count = res.data.count
      this.transposition(res.data.results)
      this.exportId = res.data.id
      this.step = 2
    } else {
      this.snackBar.error(`r_${res.code}`)
    }
  }
  back() {
    if (this.step === 2) {
      this.step = 1
      this.pages = {
        offset: 0,
        limit: PAGE_SIZE,
        count: -1,
      }
      this.data = []
    } else {
      this.nav.back()
    }
  }
}
