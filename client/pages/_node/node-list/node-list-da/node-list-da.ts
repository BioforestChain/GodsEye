import { Component } from '@angular/core'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { Api } from '@app/app.api'
import { SnackBar } from '@helpers/snackbar'
import { AppService } from '@app/app.service'
import { LoadingController } from '@ionic/angular'
import { AnimationDuration } from '@helpers/constants'

@Component({
  selector: 'node-list-da',
  templateUrl: 'node-list-da.html',
})
export class NodeListDa {
  animationDuration = AnimationDuration
  chainInfo = this.appService.getChainInfo()
  listActive: 0 | 1 = 0
  localHeight: null | number
  remoteHeight: null | number = null
  remoteHeightResStatus: 1 | 2 | 3 | 4 | 5 // 1未导入 2导入中 3导入完成 4可更新 5无可用数据库
  remoteHeightResDetail
  constructor(
    private api: Api,
    private snackBar: SnackBar,
    private appService: AppService,
    private loadingController: LoadingController
  ) {}
  @asyncLoadingGenerator()
  async reload() {
    // 本地数据库
    const localHeightRes = await this.api.daGetChainHeight({ gensisBlockSignature: this.chainInfo.gensisBlockSignature, localDB: true })
    if (localHeightRes.code === 0) {
      if (localHeightRes.data) {
        this.localHeight = localHeightRes.data
      } else {
        this.localHeight = null
      }
    } else {
      this.snackBar.error(`r_${localHeightRes.code}`)
    }
    // 远程数据库
    const remoteHeightRes = await this.api.daGetChainHeight({ gensisBlockSignature: this.chainInfo.gensisBlockSignature, localDB: false })
    if (remoteHeightRes.code === 0) {
      if (remoteHeightRes.data) {
        this.remoteHeight = remoteHeightRes.data
      } else {
        this.remoteHeight = null
      }
    } else {
      this.snackBar.error(`r_${remoteHeightRes.code}`)
    }

    const remoteDetailRes = await this.api.daGet({ gensisBlockSignature: this.chainInfo.gensisBlockSignature })
    if (remoteDetailRes.code === 0) {
      if (remoteDetailRes.data) {
        this.remoteHeightResDetail = remoteDetailRes.data
        if (this.remoteHeight) {
          this.remoteHeightResStatus = 4
        } else {
          this.remoteHeightResStatus = 1
        }
      } else {
        this.remoteHeightResDetail = null
        if (this.remoteHeight) {
          this.remoteHeightResStatus = 3
        } else {
          this.remoteHeightResStatus = 5
        }
      }
    } else {
      this.snackBar.error(`r_${remoteDetailRes.code}`)
    }
    console.log(`da status =  ${this.remoteHeightResStatus}`)
  }
  @asyncLoadingGenerator()
  async daImport() {
    const res = await this.api.daImport({ gensisBlockSignature: this.chainInfo.gensisBlockSignature })
    if (res.code === 0) {
      this.startPollingDaStatus()
      this.remoteHeightResStatus = 2
    } else {
      this.snackBar.error(`r_${res.code}`)
    }
  }
  startPollingDaStatus() {
    // todo: 开始轮询数据库导入状态
    setTimeout(async () => {
      this.remoteHeightResStatus = 3
      // 查一下是否可更新
      const res = await this.api.daGet({ gensisBlockSignature: this.chainInfo.gensisBlockSignature })
      if (res.data) {
        this.remoteHeightResDetail = res.data
        this.remoteHeightResStatus = 4
      }
    }, 8000)
  }
}
