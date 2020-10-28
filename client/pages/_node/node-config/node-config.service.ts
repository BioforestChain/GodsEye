import { Injectable } from '@angular/core'
import { LoadingController, ModalController, NavController } from '@ionic/angular'
import { AppService } from '@app/app.service'
import { Api } from '@app/app.api'
import { NodeService } from '@pages/_node/node.service'
import { ActivatedRoute } from '@angular/router'
import { SnackBar } from '@helpers/snackbar'
import { Confirm } from '@helpers/confirm'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { ReplaySubject } from 'rxjs'
import cloneDeep from 'lodash.clonedeep'

@Injectable()
export class NodeConfigService {
  private configSubject: ReplaySubject<any> = new ReplaySubject(1)
  configObservable = this.configSubject.asObservable()
  constructor(
    private api: Api,
    private route: ActivatedRoute,
    private nav: NavController,
    private snackBar: SnackBar,
    private confirm: Confirm,
    private appService: AppService,
    private nodeService: NodeService,
    private loadingController: LoadingController
  ) {}
  host
  chainInfo
  config
  @asyncLoadingGenerator()
  async updateService() {
    this.chainInfo = this.appService.getChainInfo()
    if (this.host) {
      const res = await this.api.getSystemConfigInfoDetail({
        hostname: this.host,
        gensisBlockSignature: this.chainInfo.gensisBlockSignature,
        data: { verifyType: '001', verifyKey: '' },
      })
      if (res.code === 0 && res.data.success) {
        console.log(res.data.data)
        this.config = res.data.data
        try {
          if (typeof this.config.transactionConfig.minFeePerByte === 'number') {
            this.config.transactionConfig.minFeePerByte = {
              numerator: this.config.transactionConfig.minFeePerByte,
              denominator: 1,
            }
          } else {
            this.config.transactionConfig.minFeePerByte = {
              numerator: Number((this.config.transactionConfig.minFeePerByte.numerator / this.config.transactionConfig.minFeePerByte.denominator).toFixed(8)),
              denominator: 1,
            }
          }
        } catch (e) {
          console.error(' transform minFeePerByte error')
        }
        this.configSubject.next(this.config)
      } else {
        this.snackBar.error(`r_${res.code}`)
        this.nav.navigateBack(['node', 'list'])
      }
    } else {
      const res = await this.api.getCustomConfig({ gensisBlockSignature: this.chainInfo.gensisBlockSignature, name: 'default' })
      if (res.code === 0) {
        console.log(res.data.config)
        this.config = res.data.config
        try {
          if (typeof this.config.transactionConfig.minFeePerByte === 'number') {
            this.config.transactionConfig.minFeePerByte = {
              numerator: this.config.transactionConfig.minFeePerByte,
              denominator: 1,
            }
          } else {
            this.config.transactionConfig.minFeePerByte = {
              numerator: Number((this.config.transactionConfig.minFeePerByte.numerator / this.config.transactionConfig.minFeePerByte.denominator).toFixed(8)),
              denominator: 1,
            }
          }
        } catch (e) {
          console.error(' transform minFeePerByte error')
        }
        this.configSubject.next(this.config)
      } else {
        this.snackBar.error(`r_${res.code}`)
        this.nav.navigateBack(['node', 'list'])
      }
    }
  }
  @asyncLoadingGenerator()
  async save(configEmu) {
    // #2070 这几个参数保存需要确认
    let needsConfirm = ['startConfig', 'networkConfig', 'logConfig', 'coreForProcess'].reduce((acc, cur) => {
      return configEmu.hasOwnProperty(cur) || acc
    }, false)

    const config = cloneDeep(configEmu)

    if (config.transactionConfig) {
      config.transactionConfig.minFeePerByte = {
        numerator: Number((config.transactionConfig.minFeePerByte.numerator * 100000000).toFixed(0)),
        denominator: 100000000,
      }
      if (config.transactionConfig.autoVote && config.transactionConfig.autoVote.fee)
        config.transactionConfig.autoVote.fee = String(config.transactionConfig.autoVote.fee)
    }
    let res
    let errMsg = null
    // 简化重复代码，提取errMsg，根据是否为null来判定是否成功
    // 有host的情况，除了需要判断res.code还要判断节点返回的是否success
    if (this.host) {
      // 往矿机发的时候没有就不传
      if (config.startConfig && config.startConfig.peers.length === 0) delete config.startConfig.peers
      // 端口不可改，不传
      if (config.chainPort) delete config.chainPort
      res = await this.api.setSystemConfig({
        hostname: this.host,
        gensisBlockSignature: this.chainInfo.gensisBlockSignature,
        data: { verifyType: '001', verifyKey: '', config },
      })
      if (res.code !== 0) {
        errMsg = `r_${res.code}`
      } else if (!res.data.success) {
        errMsg = res.data.message
      }
    } else {
      res = await this.api.setCustomConfig({ gensisBlockSignature: this.chainInfo.gensisBlockSignature, name: 'default', config })
      if (res.code !== 0) {
        errMsg = `r_${res.code}`
      }
    }

    if (errMsg !== null) {
      this.snackBar.error(errMsg)
    } else {
      let observable
      if (needsConfirm) {
        observable = this.confirm
          .open({
            type: 'regular',
            btn2: '确定',
            content: '修改的参数需节点重启后才可生效。',
            title: '保存成功！',
          })
          .afterClosed()
      } else {
        observable = this.snackBar.success('配置成功').afterDismissed()
      }
      observable.subscribe(x => {
        console.log(`updating service`)
        this.updateService()
      })
    }
  }
}
