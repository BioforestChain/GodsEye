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
export class ChainAdd implements AfterViewInit, OnDestroy {
  @ViewChild('genesisBlockBox') genesisBlockBox
  @ViewChild('genesisBlockInput') genesisBlockInput
  @ViewChild('licenseBox') licenseBoxInput
  @ViewChild('licenseInput') licenseInput
  genesisBlock: null | File
  license: null | File
  errorMessage: string | null
  get disabled() {
    if(this.errorMessage) return true
    if (!this.genesisBlock) return true
    if (!this.license) return true
    return false
  }
  constructor(
    private api: Api,
    private snackBar: SnackBar,
    private nav: NavController,
    private loadingController:LoadingController
  ) {
  }
  ngAfterViewInit() {

    this.genesisBlockInput.nativeElement.onchange = (v) => {
      this.genesisBlock = v.target.files[0] || null
      this.errorMessage = null
      this.checkSize()
    }
    this.licenseInput.nativeElement.onchange = (v) => {
      this.license = v.target.files[0] || null
      this.errorMessage = null
      this.checkSize()
    }
    
  }
  checkSize() {
    ;[this.genesisBlock, this.license].forEach(x => {
      if (x && (x!.size > FILE_SIZE_LIMIT)) {
        this.errorMessage = 'fileSizeExceed'
      }
    })
  }
  ngOnDestroy() {
    this.genesisBlockInput.nativeElement.onchange = null
    this.licenseInput.nativeElement.onchange = null
  }
  @asyncLoadingGenerator()
  async submit() {
    if (!(this.genesisBlock && this.license)) return

    const fd = new FormData()
    fd.append('genesisBlock', this.genesisBlock)
    fd.append('license', this.license)
    const res = await this.api.addChain(fd)
    if (res.code === 0) {
      this.snackBar.success(`上传成功`)
      this.nav.navigateForward(['chain', 'list'])
    } else {
      if (res.code === 10120 || res.code === 10118) {
        this.errorMessage=`r_${res.code}`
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
