import { Component } from '@angular/core'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { Api } from '@app/app.api'
import { SnackBar } from '@helpers/snackbar'
import { AppService } from '@app/app.service'
import { LoadingController } from '@ionic/angular'

@Component({
  selector: 'node-list-da',
  templateUrl: 'node-list-da.html',
})
export class NodeListDa {
  daStatus: 1 | 2 | 3 | 4 | 5 // 1未导入 2导入中 3导入完成 4可更新 5无可用数据库
  daHeight: null | number = null
  daDetail
  chainInfo = this.appService.getChainInfo()
  constructor(
    private api: Api,
    private snackBar: SnackBar,
    private appService: AppService,
    private loadingController: LoadingController
  ) {}
  @asyncLoadingGenerator()
  async reload() {
    const heightRes = await this.api.daGetChainHeight({ gensisBlockSignature: this.chainInfo.gensisBlockSignature })
    if (heightRes.code === 0) {
      if (heightRes.data) {
        this.daHeight = heightRes.data
      } else {
        this.daHeight = null
      }
    } else {
      this.snackBar.error(`r_${heightRes.code}`)
    }

    const res = await this.api.daGet({ gensisBlockSignature: this.chainInfo.gensisBlockSignature })
    if (res.code === 0) {
      if (res.data) {
        this.daDetail = res.data
        if (this.daHeight) {
          this.daStatus = 4
        } else {
          this.daStatus = 1
        }
      } else {
        this.daDetail = null
        if (this.daHeight) {
          this.daStatus = 3
        } else {
          this.daStatus = 5
        }
      }
    } else {
      this.snackBar.error(`r_${res.code}`)
    }
    console.log(`da status =  ${this.daStatus}`)
  }
  @asyncLoadingGenerator()
  async daImport() {
    const res = await this.api.daImport({ gensisBlockSignature: this.chainInfo.gensisBlockSignature })
    if (res.code === 0) {
      this.startPollingDaStatus()
      this.daStatus = 2
    } else {
      this.snackBar.error(`r_${res.code}`)
    }
  }
  startPollingDaStatus() {
    // todo: 开始轮询数据库导入状态
    setTimeout(async () => {
      this.daStatus = 3
      // 查一下是否可更新
      const res = await this.api.daGet({ gensisBlockSignature: this.chainInfo.gensisBlockSignature })
      if (res.data) {
        this.daDetail = res.data
        this.daStatus = 4
      }
    }, 5000)
  }
}
