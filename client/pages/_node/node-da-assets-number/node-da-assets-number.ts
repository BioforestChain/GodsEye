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
import { PAGE_SIZE } from '@helpers/constants'
import { fromEvent, Subscription } from 'rxjs'
import { debounceTime } from 'rxjs/operators'
import { infiniteScroll } from '@helpers/utils'
import { Clipboard } from '@angular/cdk/clipboard'
import { ActivatedRoute } from '@angular/router'

@Component({
  selector: 'node-da-assets-number',
  templateUrl: 'node-da-assets-number.html',
})
export class NodeDaAssetsNumber implements ViewWillEnter, ViewWillLeave {
  @ViewChild(FormGroupDirective) formDirective
  @ViewChild('tableContainer') tableContainer
  form = new FormGroup({
    address: new FormControl('', [Validators.required, Validators.pattern(/^[a-zA-Z0-9]+$/)]),
    startHeight: new FormControl('', [Validators.min(1), Validators.pattern(/^[0-9]+$/)]),
    endHeight: new FormControl('', [Validators.min(1), Validators.pattern(/^[0-9]+$/)]),
  })
  step: 1 | 2 = 1
  data = []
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
    private appService: AppService,
    private route: ActivatedRoute,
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
    const { startHeight, endHeight } = this.form.value
    if (!startHeight || !endHeight) return false
    return startHeight > endHeight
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
    await this.nodeService.exportExcel(this.exportId, this.dataSource, '账户的最终权益值.xlsx')
    this.loading = false
  }
  writeToClipboard(field, text) {
    if (!['address'].includes(field)) {
      return
    }
    this.clipboard.copy(text)
    this.snackBar.success('已复制')
  }
  transposition(result) {
    // 在这里处理数据，处理成网页上直接展示的；index为表名，aa为字段名
    this.data = [].concat(this.data, this.nodeService.daTableDataTransfer(result))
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
    this.displayColumn2 = this.dataSource.map(item => item.aa)
    this.data.forEach((item, index) => {
      this.displayColumn.push((index + 1).toString())
      this.dataSource.forEach((item2, index2) => {
        this.dataSource[index2][index + 1] = item[this.dataSource[index2]['aa']]
      })
    })
    // -   accountStatus: 账户状态 0 为正常 1 为冻结状态
    // -   isDelegate: 是否为受托人 0 为普通账户 1 为受托人
    // -   isAcceptVote: 是否接收投票 0 为不接收 1 为接收投票
    // -   addressType: 1.普通地址  2.创世受托人  3.普通受托人
  }
  
  async submit() {
    if (this.form.status === 'INVALID' || this.RangeError) return
    this.loading = true
    const value = this.form.value
    const params = { gensisBlockSignature: this.gensisBlockSignature, localDB: this.isLocalDB, ...value, ...this.pages }
    if (!params.startHeight) params.startHeight = 1
    if (!params.endHeight || params.endHeight > this.maxHeight) params.endHeight = this.maxHeight
    const res = await this.api.daAssets(params)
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
