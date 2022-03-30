import { Component, ViewChild } from '@angular/core'
import './node-da-miss-block.scss'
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
import { GetMinMaxScope, infiniteScroll } from '@helpers/utils'
import { ActivatedRoute } from '@angular/router'

@Component({
  selector: 'node-da-miss-block',
  templateUrl: 'node-da-miss-block.html',
})
export class NodeDaMissBlock implements ViewWillEnter, ViewWillLeave {
  @ViewChild(FormGroupDirective) formDirective
  @ViewChild('tableContainer') tableContainer
  getMinMaxScope = GetMinMaxScope;
  form = new FormGroup({
    startHeight: new FormControl('', [Validators.min(2), Validators.pattern(/^[0-9]+$/)]),
    endHeight: new FormControl('', [Validators.min(2), Validators.pattern(/^[0-9]+$/)]),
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
    private route: ActivatedRoute,
    private confirm: Confirm,
    private appService: AppService,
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
    await this.nodeService.exportExcel(this.exportId, this.dataSource, '掉块信息.xlsx')
    this.loading = false
  }
  transposition(result) {
    // 在这里处理数据，处理成网页上直接展示的；index为表名，aa为字段名
    this.data = [].concat(this.data, this.nodeService.daTableDataTransfer(result))
    this.dataSource = [
      { index: '高度', aa: 'height' },
      { index: '掉块数量', aa: 'dropCount' },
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
    if (!params.startHeight) params.startHeight = 2
    if (!params.endHeight || params.endHeight > this.maxHeight) params.endHeight = this.maxHeight
    const res = await this.api.daDropBlock(params)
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
