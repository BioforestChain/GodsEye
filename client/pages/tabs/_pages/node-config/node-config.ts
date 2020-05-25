import { Component, EventEmitter, HostBinding, OnDestroy, OnInit, ViewChild } from '@angular/core'
import { slideInOutAnimation } from '@helpers/animations'
import { Api } from '@app/app.api'
import { MatSnackBar } from '@angular/material/snack-bar'
import { animate, state, style, transition, trigger } from '@angular/animations'
import { FormControl, FormGroup, FormGroupDirective, Validators } from '@angular/forms'
import cloneDeep from 'lodash.clonedeep'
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
export class NodeConfig implements OnInit {
  @HostBinding('@routeAnimation') routeAnimation = true
  public showLoading: boolean = false
  constructor(private api: Api, private snackBar: MatSnackBar) {
  }
  // public config = {
  //   receiveVoteEnable: true,
  //   autoVoteEnable: false,
  //   autoVoteNumberOfcheckTrsBlock: 7,
  //   serverMarketEnable: true,
  //   minFeePerByte: 0.00653595,
  //   remark: '',
  //   // reqCheckWhiteList: { '35.194.160.104': true, '127.0.0.1': true },
  //   tradeLimitCount: 200,
  //   requestLimitEnable: true,
  //   requestLimitCount: 100,
  //   flowRequestLimitCount: 100,
  //   pingTimeout: 10000,
  //   consoleLogLevelInfo: { info: 1, warn: 2, error: 3 },
  //   consoleLogLevel: 1,
  //   interceptIllegalRequestEnable: true,
  //   fileLogLimit: 1000000000,
  //   // ip: '127.0.0.1',
  // }
  public config
  public consoleLogLevelInfo: any = [
    {value: 1, name: 'info'},
    {value: 2, name: 'warn'},
    {value: 3, name: 'error'},
  ]
  public showCard: boolean = false
  public cardTitle: string = '修改配置操作结果'
  public cardContent: string = ''
  public failInfo: { message: string, ip: string }[] = []
  public succInfo: { message: string, ip: string }[] = []

  @ViewChild(FormGroupDirective) formDirective
  public configForm = new FormGroup({
    generateBlockEnable: new FormControl(''),
    autoVoteEnable: new FormControl(''),
    receiveVoteEnable: new FormControl(''),
    serverMarketEnable: new FormControl(''),
    requestLimitEnable: new FormControl(''),
    interceptIllegalRequestEnable: new FormControl(''),
    isDirectBroadcast: new FormControl(''),
    minFeePerByte: new FormControl('', [Validators.required],
      (control) => {
        if (control.value < 0) return Promise.resolve({ positive: true })
        try {
          if (control.value.toString().split('.')[1].length > 8) return Promise.resolve({ beyond: true })
        } catch (e) {

        }
        return Promise.resolve(null)
      },
    ),
    pingTimeout: new FormControl('', [Validators.required],
      (control) => {
        if (control.value < 0) return Promise.resolve({ positive: true })
        if (control.value != parseInt(control.value)) return Promise.resolve({ integer: true })
        if (control.value < 5 || control.value > 60) return Promise.resolve({ beyond: true })
        return Promise.resolve(null)
      },
    ),
    requestLimitCount: new FormControl('', [Validators.required],
      (control) => {
        if (control.value < 0) return Promise.resolve({ positive: true })
        if (control.value != parseInt(control.value)) return Promise.resolve({ integer: true })
        if (control.value < 60 || control.value > 6000) return Promise.resolve({ beyond: true })
        return Promise.resolve(null)
      },
    ),
    flowRequestLimitCount: new FormControl('', [Validators.required],
      (control) => {
        if (control.value < 0) return Promise.resolve({ positive: true })
        if (control.value != parseInt(control.value)) return Promise.resolve({ integer: true })
        if (control.value < 12 || control.value > 1024) return Promise.resolve({ beyond: true })
        return Promise.resolve(null)
      },
    ),
    consoleLogLevel: new FormControl('', [Validators.required]),
    fileLogLimit: new FormControl('', [Validators.required],
      (control) => {
        if (control.value < 0) return Promise.resolve({ positive: true })
        if (control.value != parseInt(control.value)) return Promise.resolve({ integer: true })
        return Promise.resolve(null)
      },
    ),
    tradeLimitCount: new FormControl('', [Validators.required],
      (control) => {
        if (control.value < 0) return Promise.resolve({ positive: true })
        if (control.value != parseInt(control.value)) return Promise.resolve({ integer: true })
        return Promise.resolve(null)
      },
    ),
    autoVoteNumberOfcheckTrsBlock: new FormControl('', [Validators.required],
      (control) => {
        if (control.value < 0) return Promise.resolve({ positive: true })
        if (control.value != parseInt(control.value)) return Promise.resolve({ integer: true })
        if (control.value < 6 || control.value > 57) return Promise.resolve({ beyond: true })
        return Promise.resolve(null)
      },
    ),
    remark: new FormControl(''),
  })
   ngOnInit() {
     this.getConfig()
  }
  async getConfig() {
    this.showLoading = true
    const res = await this.api.getSystemConfig().finally(() => this.showLoading = false)
    if (res.status === 1) {
      const a = res.succInfo[0]
      if (!a) {
        if (res.failInfo[0]) {
          this.failInfo = res.failInfo || []
          this.succInfo = res.succInfo || []
          this.snackBar.open((res.msg || '获取配置失败') + '。底部查看查询结果', '关闭', { duration: 2000 })
          this.cardTitle = res.msg
          this.showCard = true
        } else {
          this.snackBar.open(res.msg || '获取配置失败', '关闭', { duration: 2000 })
        }
        return
      }
      this.config = {
        generateBlockEnable: a.generateBlockEnable,
        autoVoteEnable: a.autoVoteEnable,
        receiveVoteEnable: a.receiveVoteEnable,
        serverMarketEnable: a.serverMarketEnable,
        requestLimitEnable: a.requestLimitEnable,
        interceptIllegalRequestEnable: a.interceptIllegalRequestEnable,
        isDirectBroadcast: a.isDirectBroadcast,
        minFeePerByte: a.minFeePerByte,
        pingTimeout: (a.pingTimeout / 1000).toFixed(0),
        requestLimitCount: a.requestLimitCount,
        flowRequestLimitCount: (a.flowRequestLimitCount / 1024).toFixed(0),
        consoleLogLevel: a.consoleLogLevel,
        fileLogLimit: (a.fileLogLimit / 1024 / 1024).toFixed(0), // 转kb
        tradeLimitCount: a.tradeLimitCount,
        autoVoteNumberOfcheckTrsBlock: a.autoVoteNumberOfcheckTrsBlock,
        remark: a.remark,
      }
      this.consoleLogLevelInfo = Object.keys(a.consoleLogLevelInfo).map(item => {
        return { value: a.consoleLogLevelInfo[item], name: item }
      })
      this.configForm.setValue(this.config)
    } else {
      this.snackBar.open(res.msg || '获取配置失败', '关闭', { duration: 2000 })
    }
  }
  async submit() {
    if (this.configForm.status === 'INVALID') {
      return
    }
    const config = cloneDeep(this.configForm.value)
    if (!config.consoleLogLevel) {
      return
    }
    // autoVoteEnable: a.autoVoteEnable,
    //   receiveVoteEnable: a.receiveVoteEnable,
    //   serverMarketEnable: a.serverMarketEnable,
    //   requestLimitEnable: a.requestLimitEnable,
    //   interceptIllegalRequestEnable: a.interceptIllegalRequestEnable,
    config.generateBlockEnable = !!config.generateBlockEnable
    config.autoVoteEnable = !!config.autoVoteEnable
    config.receiveVoteEnable = !!config.receiveVoteEnable
    config.serverMarketEnable = !!config.serverMarketEnable
    config.requestLimitEnable = !!config.requestLimitEnable
    config.interceptIllegalRequestEnable = !!config.interceptIllegalRequestEnable
    config.isDirectBroadcast = !!config.isDirectBroadcast
    config.consoleLogLevel = Number(config.consoleLogLevel)
    config.flowRequestLimitCount = config.flowRequestLimitCount * 1024
    config.fileLogLimit = config.fileLogLimit * 1024 * 1024
    config.pingTimeout = config.pingTimeout * 1000
    this.showLoading = true
    this.showCard = false
    const res = await this.api.setSystemConfig(config).finally(() => this.showLoading = false)
    if (res.status === 1) {
      this.cardContent = res.msg
      this.showCard = true
      this.cardTitle = '修改配置操作结果'
      this.failInfo = res.failInfo || []
      this.succInfo = res.succInfo || []
      if (this.succInfo.length > 0) {
        this.snackBar.open(res.msg, '关闭' || '操作成功', { duration: 2000 })
      } else {
        this.snackBar.open(res.msg || '操作失败', '关闭', { duration: 2000 })
      }
    } else {
      this.snackBar.open(res.msg || '操作失败', '关闭', { duration: 2000 })
    }
  }
  resetForm() {
    setTimeout(() => {
      this.formDirective.resetForm()
      this.getConfig()
      this.showCard = false
    })
  }
  closeCard() {
    this.showCard = false
  }
}


