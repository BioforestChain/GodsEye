import { AfterViewInit, Component, OnDestroy, OnInit, ViewChild, ViewChildren, QueryList } from '@angular/core'
import './node-config.scss'
import { LoadingController, ModalController, NavController, ViewWillEnter, ViewWillLeave } from '@ionic/angular'
import { debounceTime, last, takeLast } from 'rxjs/operators'
import { Subscription, from, interval } from 'rxjs'
import { mapTo, map, debounce } from 'rxjs/operators'
import { AppService } from '@app/app.service'
import { Api } from '@app/app.api'
import { NODE_LIST_TYPE } from '@helpers/constants'
import { NodeService } from '@pages/_node/node.service'
import { ActivatedRoute, Router } from '@angular/router'
import { SnackBar } from '@helpers/snackbar'
import { Confirm } from '@helpers/confirm'
import { FormControl, FormGroup, FormGroupDirective, Validators } from '@angular/forms'
import { emailReg, passwordReg } from '@helpers/utils'
import { NodeConfigService } from '@pages/_node/node-config/node-config.service'
import { ModalSyncConfig } from '@pages/_node/node-config/modal-sync-config/modal-sync-config'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { XhrFactory } from '@angular/common/http'
import { NodeConfigHelper } from './node-config-helper'

@Component({
  selector: 'node-config',
  templateUrl: 'node-config.html',
})
export class NodeConfig implements ViewWillEnter, ViewWillLeave {
  constructor(
    private nodeConfigService: NodeConfigService,
    private modal: ModalController,
    private route: ActivatedRoute,
    private confirm: Confirm,
    private nav: NavController,
    private helper: NodeConfigHelper
  ) {}
  @ViewChild('start') _start
  @ViewChild('flow') _flow
  @ViewChild('network') _network
  @ViewChild('log') _log
  @ViewChild('transcation') _transcation
  @ViewChild('notice') _notice
  @ViewChild('disk') _disk
  @ViewChild('other') _other
  configs = []
  config
  originalConfig
  host
  configSub: Subscription
  tabSelectedIndex: number = 0
  lastIndex: number = 0
  async ionViewWillEnter() {
    const host = this.route.snapshot.paramMap.get('host')
    if (host !== 'null') {
      this.nodeConfigService.host = host
      this.host = host
    }
    this.configs = [this._start, this._flow, this._network, this._log, this._transcation, this._notice, this._disk, this._other]
    await this.nodeConfigService.updateService()
    this.nodeConfigService.configObservable.subscribe(config => {
      this.config = config
      this.originalConfig = JSON.parse(JSON.stringify(config))
    })
  }
  discardChange() {
    // const changed = this.configs
    //   .map(x => {
    //     if (!x) return false
    //     if (!x.form) return false
    //     return x.form.dirty as boolean
    //   })
    //   .reduce((acc, cur) => {
    //     return cur || acc
    //   }, false)
    const changed = this.configs[this.lastIndex].form.dirty
    if (changed) {
      return this.confirm
        .open({
          type: 'regular',
          content: '当前页面信息未保存，是否放弃修改内容？',
          btn1: '取消',
          btn2: '确定',
        })
        .afterClosed()
        .pipe(map(x => (x ? true : false)))
    } else {
      return from([true])
    }
  }
  back() {
    this.discardChange().subscribe(x => {
      if (x) {
        this.nav.back()
      }
    })
  }
  ionViewWillLeave() {
    if (this.configSub) this.configSub.unsubscribe()
  }

  activeTabs(index, event) {
    this.discardChange()
      //.pipe(debounce(x => interval(500)))
      .subscribe(async x => {
        if (x) {
          const c = this.configs[this.lastIndex]

          if (c.__configPartName === null) {
            this.helper.setupForm(c.form, this.originalConfig)
            c.form.markAsPristine()
          } else if (typeof c.__configPartName === 'string') {
            this.helper.setupForm(c.form, this.originalConfig[c.__configPartName])
            c.form.markAsPristine()
          }
          this.lastIndex = index
          this.tabSelectedIndex = index
          event.target.scrollIntoView(true)
        }
      })
  }
  syncConfigModal
  async openSyncConfigModal() {
    this.syncConfigModal = await this.modal.create({
      component: ModalSyncConfig,
      componentProps: {},
      mode: 'md',
    })
    await this.syncConfigModal.present()
  }
  // @asyncLoadingGenerator()
  // async setConfigToNode(nodeList) {
  //   console.log(nodeList)
  // }
}

const config = {
  '//': '矿机配置，可更改',
  '//chainPort': '端口号',
  chainPort: {
    turnserver: 19001,
    system_websocket_port: 19003,
    clusterLock: 19004,
    grpc: 19005,
    update_service_port: 19007,
    service_port: 19009,
    mongodb: 19010,
    comlink_port: 19019,
  },
  transactionConfig: {
    '//receiveVoteEnable': '是否接收投票',
    receiveVoteEnable: true,
    '//minFeePerByte': '最小固定手续费/ 交易转账fee*字节长度 = 交易所需要的最小费用',
    minFeePerByte: {
      numerator: 1,
      denominator: 153,
    },
    '//maxTransactionLimitForVote': '每轮可处理的最大投票交易数',
    maxTransactionLimitForVote: 5700000,
    '//transactionsLimitPerBlock': '区块事件阈值',
    transactionsLimitPerBlock: 128000,
    '//autoVote': '自动投票',
    autoVote: {
      enable: true,
      useConfigFee: false,
      fee: '100',
      '//priorRecommendedNumber': '是否优先保证推荐人个数',
      priorRecommendedNumber: true,
      '//maxNumberOfRecommended': '选出的推荐人数量上限',
      maxNumberOfRecommended: 57,
      '//numberOfRounds': '选取的区块范围, 最近的 100 轮',
      numberOfRounds: 100,
      '//productivityPercent': '在线率占比',
      productivityPercent: 40,
      '//forgedBlocksPercent': '打块数量占比',
      forgedBlocksPercent: 30,
      '//applyTxPercent': '打包交易数量占比',
      applyTxPercent: 15,
      '//votePercent': '上一轮的得票率占比',
      votePercent: 10,
      '//newDelegatePercent': '新受托人占比',
      newDelegatePercent: 5,
      '//minBeSelectProductivity': '最小可被推荐得账户在线率',
      minBeSelectProductivity: 5,
    },
  },
  '//coreForProcess': '进程数量：处理交易的进程数、处理账户的进程数、处理未处理交易的进程数',
  coreForProcess: {
    forceUseConfig: true,
    '//coreNumForDealTransaction': '推荐 cpu 数相同',
    coreNumForDealTransaction: 1,
    '//coreNumForMemInfo': '推荐 cpu 数的 1/5',
    coreNumForMemInfo: 1,
    '//coreNumForUntreatedTrs': '推荐 cpu 数的 1/5',
    coreNumForUntreatedTrs: 1,
  },
  '//logConfig': '日志配置',
  logConfig: {
    '//consoleLogLevel': '控制台日志等级',
    consoleLogLevel: 'info',
    '//fileLogLevel': '文件日志等级',
    fileLogLevel: 'info',
    '//fileLogLimit': '日志大小限制(b)',
    fileLogLimit: 104857600,
    '//fileLogBackup': '备份日志时分割的份数',
    fileLogBackup: 100,
    '//fileLogDateExpire': '日志过期时间',
    fileLogDateExpire: false,
    '//fileLogDaysToKeep': '日志保存时间',
    fileLogDaysToKeep: 30,
  },
  networkConfig: {
    grpcEnable: true,
  },
  '//forging': '打块配置：打块账户的密钥',
  forging: {
    secrets: [],
  },
  '//startConfig': '启动参数',
  startConfig: {
    useCheckPoint: true,
    numberOfReservedCheckPoint: 7,
    '//peers': '节点配置：初始连接节点 ip ',
    peers: [],
    maxChannelNumber: 120,
    '//generateBlockEnable': '开启是否打块，true：开始打块，false：停止打块',
    generateBlockEnable: true,
    '//remark': '区块备注',
    remark: '',
  },
  '//reqCheckWhiteList': '请求限制白名单',
  reqCheckWhiteList: {
    '35.194.160.104': true,
    '127.0.0.1': true,
  },
  '//mongoDb': '数据库配置：支持外部连接、端口号、用户名、密码、查询限制、数据库路径、数据库日志路径',
  mongoDb: {
    externalConnection: true,
    user: {
      user: '',
      pwd: '',
    },
    '//limitPerQuery': '分页查询一次性最大查询条数',
    limitPerQuery: 10000,
    '//cmdLimitPerQuery': '命令行分页查询一次性最大查询条数',
    cmdLimitPerQuery: 20,
    '//limitPerInsert': '分页插入一次性最大插入条数',
    limitPerInsert: 10000,
    dbPath: {
      win32: 'chaindata\\db',
      linux: 'chaindata/db',
      darwin: 'chaindata/db',
      freebsd: '',
      aix: '',
    },
    logPath: {
      win32: 'chaindata\\log',
      linux: 'chaindata/log',
      darwin: 'chaindata/log',
      freebsd: '',
      aix: '',
    },
  },
  '//flowControlConfig':
    '流控配置:requestLimit为请求数限制，apiRequestLimit为接口请求次数，flowRequestLimit为流量请求量，count单位为b，time为限制时间，单位为ms，type=999代表不限制请求方式',
  flowControlConfig: {
    requestLimit: {
      enable: false,
      count: 120,
      apiRequestInterface: {},
      time: 60000,
    },
    flowRequestLimit: {
      count: 51200,
      enable: false,
      time: 60000,
    },
  },
  '//apiRequestBlackIp': '开启禁用了访问不存在的api的IP',
  apiRequestBlackIp: false,
  noticeConfig: {
    enable: true,
    '//emailSendCondition': '邮箱发送条件',
    sendCondition: {
      usageCPU: 0.9,
      usageDisk: 0.9,
      usageMemory: 0.9,
      missedBlocks: 5,
    },
    '//sendIntervalTime': '邮箱发送间隔时间，单位小时',
    sendIntervalTime: 1,
  },
  '//interceptIllegalRequestEnable': '拦截非法请求',
  interceptIllegalRequestEnable: true,
  '//serverMarketEnable': '开启服务市场',
  serverMarketEnable: true,
  '//developerSDK': '开发者SDK配置参数',
  developerSDK: {
    eventTimeoutMS: 6000000,
  },
  '//miningMachineVersionName': '节点的版本名称',
  miningMachineVersionName: 'BFChain ARK II',
  '//diskMonitorConfig': '磁盘监控',
  diskMonitorConfig: {
    enable: true,
    '//clearPath': '监控磁盘路径',
    clearPath: ['logs', 'backup', 'mongobackup'],
    clearWhenFreeSpaceLowerThan: 10,
    clearWithSuffix: [],
    noClearWithSuffix: [],
    noClearWithLastModifyTimeGreaterThen: 3600,
    '//checkInterval': '检查时间间隔,单位小时',
    checkInterval: 1,
  },
}
