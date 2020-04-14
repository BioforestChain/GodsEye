import { Component, EventEmitter, HostBinding, OnDestroy, OnInit } from '@angular/core'
import { slideInOutAnimation } from '@helpers/animations'
import { Api } from '@app/app.api'
import { MatSnackBar } from '@angular/material/snack-bar'
import { animate, state, style, transition, trigger } from '@angular/animations'
import { Subject } from 'rxjs'
import { debounceTime } from 'rxjs/operators'
import './node-config.scss'

@Component({
  selector: 'node-config',
  templateUrl: 'node-config.html',
  animations: [
    slideInOutAnimation,
    trigger('openClose', [
      state('true', style({ height: '*' })),
      state('false', style({ height: '0px' })),
      transition('true => false', animate(100)),
      transition('false => true', animate(300))
    ])
  ],
})
export class NodeConfig extends Subject<string> implements OnInit, OnDestroy {
  @HostBinding('@routeAnimation') routeAnimation = true
  public showLoading: boolean = false
  constructor(private api: Api, private snackBar: MatSnackBar) {
    super()
  }
  public config = {
    receiveVoteEnable: true,
    autoVoteEnable: false,
    autoVoteNumberOfcheckTrsBlock: 7,
    serverMarketEnable: true,
    minFeePerByte: 0.00653595,
    remark: '',
    reqCheckWhiteList: { '35.194.160.104': true, '127.0.0.1': true },
    tradeLimitCount: 200,
    requestLimitEnable: true,
    requestLimitCount: 100,
    flowRequestLimitCount: 100,
    pingTimeout: 10000,
    consoleLogLevelInfo: { info: 1, warn: 2, error: 3 },
    consoleLogLevel: 1,
    interceptIllegalRequestEnable: true,
    fileLogLimit: 1000000000,
    ip: '127.0.0.1',
  }
  public showCard: boolean = false
  public cardTitle: string = '修改配置操作结果'
  public cardContent: string = ''
  public failInfo: { message: string }[] = []
  public succInfo: { message: string }[] = []
  async ngOnInit() {
    this.showLoading = true
    const res = await this.api.getSystemConfig().finally(() => this.showLoading = false)
    if (res.status === 1) {
      this.config = res.succInfo[0]
    } else {
      this.snackBar.open(res.msg || '获取配置失败', '关闭', { duration: 2000 })
    }
    this.asObservable().pipe(debounceTime(100)).subscribe(async (key) => {
      this.showLoading = true
      this.showCard = false
      const res = await this.api.setSystemConfig({ [key]: this.config[key] }).finally(() => this.showLoading = false)
      if (res.status === 1) {
        this.cardContent = res.msg
        this.showCard = true
        this.failInfo = res.failInfo || []
        this.succInfo = res.succInfo || []
        this.snackBar.open(res.msg, '关闭' || '操作成功', { duration: 2000 })
      } else {
        this.snackBar.open(res.msg || '操作失败', '关闭', { duration: 2000 })
      }
    })
  }
  changeConfig(key) {
    this.next(key)
  }
  closeCard() {
    this.showCard = false
  }
  ngOnDestroy() {
    this.unsubscribe()
  }
}


