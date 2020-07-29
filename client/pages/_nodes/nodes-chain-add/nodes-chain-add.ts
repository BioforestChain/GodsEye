import { AfterViewInit, Component, OnDestroy, OnInit, ViewChild } from '@angular/core'

import './nodes-chain-add.scss'
import { Api } from '@app/app.api'
import { SnackBar } from '@helpers/snackbar'
import { Router } from '@angular/router'
import { LoadingController } from '@ionic/angular'


@Component({
  selector: 'nodes-chain-add',
  templateUrl: 'nodes-chain-add.html',
})
export class NodesChainAdd implements AfterViewInit, OnDestroy {
  @ViewChild('genesisBlockBox') genesisBlockBox
  @ViewChild('genesisBlockInput') genesisBlockInput
  @ViewChild('licenseBox') licenseBoxInput
  @ViewChild('licenseInput') licenseInput
  genesisBlock: null | File
  license: null | File
  errorCode: null | number
  get disabled() {
    if (this.errorCode) return true
    if (!this.genesisBlock) return true
    if (!this.license) return true
    return false
  }
  constructor(private api: Api, private router: Router, private snackBar: SnackBar,private loadingController:LoadingController) {
  }
  ngAfterViewInit() {
    this.genesisBlockInput.nativeElement.onchange = (v) => {
      this.genesisBlock = v.target.files[0] || null
      this.errorCode = null
    }
    this.licenseInput.nativeElement.onchange = (v) => {
      this.license = v.target.files[0] || null
      this.errorCode = null
    }
  }
  ngOnDestroy() {
    this.genesisBlockInput.nativeElement.onchange = null
    this.licenseInput.nativeElement.onchange = null
  }
  async submit() {
    if (!(this.genesisBlock && this.license)) return
    const loading = this.loadingController.create()
    ;(await loading).present()
    const fd = new FormData()
    fd.append('genesisBlock', this.genesisBlock)
    fd.append('license', this.license)
    const res = await this.api.addChain(fd)
    if (res.code === 0) {
      ;(await loading).dismiss()
      this.snackBar.success(`上传成功`)
      this.router.navigate(['nodes', 'list'])
    } else {
      if (res.code === 10120 || res.code === 10118) {
        this.errorCode = res.code
      }
      ;(await loading).dismiss()
      this.snackBar.error(`Res${res.code}`)
    }
  }
}
