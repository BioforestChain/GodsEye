import { AfterViewInit, Component, OnDestroy, OnInit, ViewChild } from '@angular/core'

import './chain-add.scss'
import { Api } from '@app/app.api'
import { SnackBar } from '@helpers/snackbar'
import { LoadingController, NavController } from '@ionic/angular'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { FILE_SIZE_LIMIT } from '@helpers/constants'

@Component({
  selector: 'chain-add',
  templateUrl: 'chain-add.html',
})
export class ChainAdd {
  @ViewChild('genesisBlockBox') genesisBlockBox
  @ViewChild('genesisBlockInput') genesisBlockInput
  @ViewChild('licenseBox') licenseBoxInput
  @ViewChild('licenseInput') licenseInput
  genesisBlock: null | File
  license: null | File
  errorMessage: string | null
  loading = false
  get disabled() {
    if (this.errorMessage) return true
    if (!this.genesisBlock) return true
    if (!this.license) return true
    return false
  }
  constructor(private api: Api, private snackBar: SnackBar, private nav: NavController, private loadingController: LoadingController) {}
  checkSize() {
    ;[this.genesisBlock, this.license].forEach(x => {
      if (x && x!.size > FILE_SIZE_LIMIT) {
        this.errorMessage = 'fileSizeExceed'
      }
    })
  }
  handleLicenseFileChange(f) {
    if (!f) {
      return
    }
    this.license = f
    this.errorMessage = null
    this.checkSize()
  }
  handleGenesisBlockFileChange(f) {
    if (!f) {
      return
    }
    this.genesisBlock = f
    this.errorMessage = null
    this.checkSize()
  }
  async submit() {
    if (!(this.genesisBlock && this.license)) return
    this.loading = true
    const fd = new FormData()
    fd.append('genesisBlock', this.genesisBlock)
    fd.append('license', this.license)
    const res = await this.api.addChain(fd)
    this.loading = false
    if (res.code === 0) {
      this.snackBar.success(`新增成功`)
      this.nav.navigateBack(['server', 'chain-list'])
    } else {
      if (res.code === 10120 || res.code === 10118) {
        this.errorMessage = `r_${res.code}`
      }
      this.snackBar.error(`c_fileUploadFail`)
    }
  }
}
// 源文件 => 用 fileReader拿到字符串，转json
// const data = {
//     ip: '',
//     systemkey: '',
//     secret: [
//       '','',''
//     ]
// }
// 加密方式 => systemKey 保存
// const { cryptoSecret } = await this.api.getAes256Encrypt({ secret, systemKey: keys.systemKey })
// 加密后 => postJson
// const data = {
//     ip: '',
//     systemkey: '',
//     cryptoSecret: [
//       '','',''
//     ]
// }
