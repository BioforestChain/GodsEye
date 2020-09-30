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
  ) {
  }
  host
  chainInfo
  config
  @asyncLoadingGenerator()
  async updateService() {
    this.chainInfo = this.appService.getChainInfo()
    if (this.host) {
      const res = await this.api.getSystemConfigInfoDetail({
        hostname: this.host,
        magic: this.chainInfo.magic,
        data: { verifyType: '001', verifyKey: '' }
      })
      if (res.code === 0 && res.data.success) {
        console.log(res.data.data)
        this.config = res.data.data
        try {
          if (typeof this.config.transactionConfig.minFeePerByte === 'number') {
            this.config.transactionConfig.minFeePerByte = {
              numerator: this.config.transactionConfig.minFeePerByte,
              denominator: 1
            }
          } else {
            this.config.transactionConfig.minFeePerByte = {
              numerator: Number((this.config.transactionConfig.minFeePerByte.numerator / this.config.transactionConfig.minFeePerByte.denominator).toFixed(8)),
              denominator: 1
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
      const res = await this.api.getCustomConfig({ magic: this.chainInfo.magic, name: 'default' })
      if (res.code === 0) {
        console.log(res.data.config)
        this.config = res.data.config
        try {
          if (typeof this.config.transactionConfig.minFeePerByte === 'number') {
            this.config.transactionConfig.minFeePerByte = {
              numerator: this.config.transactionConfig.minFeePerByte,
              denominator: 1
            }
          } else {
            this.config.transactionConfig.minFeePerByte = {
              numerator: Number((this.config.transactionConfig.minFeePerByte.numerator / this.config.transactionConfig.minFeePerByte.denominator).toFixed(8)),
              denominator: 1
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
    const config = cloneDeep(configEmu)
    if (config.startConfig && config.startConfig.peers.length === 0) delete config.startConfig.peers
    if (config.transactionConfig) {
      config.transactionConfig.minFeePerByte = {
        numerator: Number((config.transactionConfig.minFeePerByte.numerator * 100000000).toFixed(0)),
        denominator: 100000000
      }
      if (config.transactionConfig.autoVote && config.transactionConfig.autoVote.fee) config.transactionConfig.autoVote.fee = String(config.transactionConfig.autoVote.fee)
    }
    if (this.host) {
      const res = await this.api.setSystemConfig({
        hostname: this.host,
        magic: this.chainInfo.magic,
        data: { verifyType: '001', verifyKey: '', config }
      })
      if (res.code === 0) {
        if (res.data.success) {
          this.snackBar.success('配置成功')
          this.updateService()
          // Object.assign(this.config, config)
          // this.configSubject.next(this.config)
        } else {
          this.snackBar.error(res.data.message)
        }
      } else {
        this.snackBar.error(`r_${res.code}`)
      }
    } else {
      const res = await this.api.setCustomConfig({ magic: this.chainInfo.magic, name: 'default', config })
      if (res.code === 0) {
        this.snackBar.success(`保存成功`)
        this.updateService()
        // Object.assign(this.config, config)
        // this.configSubject.next(this.config)
      } else {
        this.snackBar.error(`r_${res.code}`)
      }
    }
  }
}
