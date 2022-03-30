import { Component, ViewChild } from '@angular/core'
import './node-da-query-transaction.scss'
import { LoadingController, NavController, ViewWillEnter, ViewWillLeave, ModalController } from '@ionic/angular'
import { FormControl, FormGroup, FormGroupDirective, Validators } from '@angular/forms'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { Api } from '@app/app.api'
import { SnackBar } from '@helpers/snackbar'
import { AppService } from '@app/app.service'
import { NodeService } from '@pages/_node/node.service'
import { Confirm } from '@helpers/confirm'
import { PAGE_SIZE, TRANSACTION_TYPES } from '@helpers/constants'
import { GetMinMaxScope, infiniteScroll } from '@helpers/utils'
import { fromEvent, Subscription } from 'rxjs'
import { debounceTime } from 'rxjs/operators'
import { NodeDaQueryTransactionDetail } from './node-da-query-transaction-detail/node-da-query-transaction-detail'
import { Clipboard } from '@angular/cdk/clipboard'
import { ActivatedRoute } from '@angular/router'

@Component({
  selector: 'node-da-query-transaction',
  templateUrl: 'node-da-query-transaction.html',
})
export class NodeDaQueryTransaction implements ViewWillEnter, ViewWillLeave {
  getMinMaxScope = GetMinMaxScope;
  transactionTypes = TRANSACTION_TYPES
  @ViewChild(FormGroupDirective) formDirective
  @ViewChild('tableContainer') tableContainer
  form = new FormGroup({
    senderId: new FormControl('', [Validators.pattern(/^[a-zA-Z0-9]+$/)]),
    recipientId: new FormControl('', [Validators.pattern(/^[a-zA-Z0-9]+$/)]),
    signature: new FormControl('', [Validators.pattern(/^[a-zA-Z0-9]+$/)]),
    type: new FormControl(),
    startHeight: new FormControl('', [Validators.min(1), Validators.pattern(/^[0-9]+$/)]),
    endHeight: new FormControl('', [Validators.min(1), Validators.pattern(/^[0-9]+$/)]),
  })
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
    private appService: AppService,
    private route: ActivatedRoute,
    private modal: ModalController,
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
  writeToClipboard(field, text) {
    if (!['senderId', 'recipientId'].includes(field)) {
      return
    }
    this.clipboard.copy(text)
    this.snackBar.success('已复制')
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
    await this.nodeService.exportExcel(this.exportId, this.dataSource, '事件详情.xlsx')
    this.loading = false
  }
  transposition(result) {
    // 在这里处理数据，处理成网页上直接展示的；index为表名，aa为字段名
    this.data = [].concat(this.data, this.nodeService.daTableDataTransfer(result))
    console.log(this.data)
    this.dataSource = [
      { index: '高度', aa: 'height' },
      { index: '类型', aa: 'type' },
      { index: '发起者', aa: 'senderId' },
      { index: '接收者', aa: 'recipientId' },
      { index: '发生金额', aa: 'changeAssets' },
      { index: '发起者余额', aa: 'senderBalance' },
      { index: '接收者余额', aa: 'recipientBalance' },
      { index: '操作', aa: 'operate' },
    ]
    this.displayColumn = ['index']
    this.displayColumn2 = this.dataSource.map(item => item.aa)
    this.data.forEach((item, index) => {
      this.displayColumn.push((index + 1).toString())
      this.dataSource.forEach((item2, index2) => {
        this.dataSource[index2][index + 1] = item[this.dataSource[index2]['aa']]
      })
    })
    console.log(this.dataSource)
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
  
  async submit() {
    if (this.form.status === 'INVALID' || this.RangeError) return
    this.loading = true
    const value = this.form.value
    const params = { gensisBlockSignature: this.gensisBlockSignature, localDB: this.isLocalDB, ...value, ...this.pages }
    if (!params.startHeight) params.startHeight = 1
    if (!params.endHeight || params.endHeight > this.maxHeight) params.endHeight = this.maxHeight
    const res = await this.api.daQueryTransaction(params)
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
  async showModal(data) {
    const modal = await this.modal.create({
      component: NodeDaQueryTransactionDetail,
      componentProps: {
        signature: data.signature,
        isLocalDB: this.isLocalDB
      },
      mode: 'ios',
    })
    await modal.present()
  }
  viewData(element) {
    this.showModal(element)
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
