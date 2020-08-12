import { Component, AfterViewInit, OnDestroy, ViewChild, Input, Output, EventEmitter, OnInit } from '@angular/core'
import { Router } from '@angular/router'
import { LoadingController } from '@ionic/angular'

import { SnackBar } from '@helpers/snackbar'
import { Api } from '@app/app.api'
import './add-delegate.scss'
import { FormGroup, FormControl, Validators, AbstractControl } from '@angular/forms'
import { ipPortReg, passwordReg, nodePasswordReg, ipReg, cryptoSha256 } from '@helpers/utils'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { AppService, ChainInfo } from '@app/app.service'

import { getAddressFromSecret } from '@helpers/utils'
import { mapp2pProtocolHelper } from '@helpers/mapp2p-protocol'
import { getHexFromArrayBuffer } from '@bfchain/util-encoding-hex'
import { NodeService } from '@pages/_node/node.service'

@Component({
  selector: 'add-delegate',
  templateUrl: 'add-delegate.html',
})
export class AddDelegate implements AfterViewInit, OnDestroy {
  constructor(
    private api: Api,
    private router: Router,
    private snackBar: SnackBar,
    private loadingController: LoadingController,
    private appService: AppService,
    private nodeService: NodeService
  ) {}
  @ViewChild('delegateBox') delegateBox
  @ViewChild('delegateInput') delegateInput
  @Input() mode: 'batch' | 'single' = 'batch'
  @Output() done = new EventEmitter()
  delegate: null | File
  errorMessage: null | string
  get canSubmitBatch() {
    if (this.errorMessage) return false
    if (!this.delegate) return false
    return true
  }

  get canSubmit() {
    return this.form.status === 'VALID'
  }

  isShowPassword = false
  secretKeys: { name: string; ctrl: AbstractControl; removing: boolean; index: number }[] = []

  form = new FormGroup({
    nodeIp: new FormControl('', [Validators.required, Validators.pattern(ipPortReg)]),
    nodePassword: new FormControl('', [Validators.required]),
    nodeName: new FormControl('', [Validators.required, Validators.maxLength(12), Validators.minLength(2)]),
  })
  chainInfo: ChainInfo = this.appService.getChainInfo()

  ngAfterViewInit() {
    this.delegateInput.nativeElement.onchange = event => {
      this.delegate = event.target.files[0]
      this.errorMessage = null
    }
  }

  reset(field: string) {
    this.form.controls[field].reset('')
  }

  secretPrefix = 'secretKey'
  addSecretKey() {
    const c = new FormControl('', [Validators.required])
    const index = this.secretKeys.length + 1
    const name = `${this.secretPrefix}_${index}`
    const item = { name, ctrl: c, removing: false, index }
    this.secretKeys.splice(0, 0, item)
    this.form.addControl(name, c)
  }

  deleteSecretKey(name: string) {
    const idx = this.secretKeys.findIndex(x => x.name === name)
    if (idx >= 0) {
      this.secretKeys.splice(idx, 1)
      this.form.removeControl(name)
    }
  }
  showResDetail(res) {
    console.log(res)
    this.done.emit(res)
  }
  @asyncLoadingGenerator()
  async submit() {
    if (this.form.status === 'INVALID') return
    const value = this.form.value
    const accounts = {}
    for (const item of Object.keys(value)) {
      if (item.includes(this.secretPrefix)) {
        const address = await getAddressFromSecret(value[item])
        accounts[address] = await mapp2pProtocolHelper.encrypt(value[item], value.nodePassword)
      }
    }
    const params = {
      magic: this.chainInfo.magic,
      bnid: this.chainInfo.bnid,
      host: value.nodeIp,
      password: await cryptoSha256(value.nodePassword),
      name: value.nodeName,
      accounts,
    }
    const res = await this.api.addNodeIdentity({
      hostname:value.nodeIp,
      magic:this.chainInfo.magic,
      accounts
    })
    if (res.code === 0) {
      this.showResDetail(res)
    } else {
      this.snackBar.error(`r_${res.code}`)
    }
  }

  @asyncLoadingGenerator()
  async submitBatch() {
    if (!this.delegate) return
    const reader = new FileReader()
    reader.readAsText(this.delegate)
    try {
      const json: any = await new Promise((resolve, reject) => {
        reader.onload = function(event) {
          if (typeof event.target.result === 'string') {
            try {
              const res = JSON.parse(event.target.result)
              resolve(res)
            } catch (e) {
              reject('文件解析失败')
            }
          } else {
            reject('文件读取失败')
          }
        }
      })
      console.log(json)
      
        if (!Array.isArray(json)) return (this.errorMessage = '文件格式不对，未读取到数组')
        
        
        const accounts = {}
        for (const item2 of json) {
          const address = await getAddressFromSecret(item2.secret)
          const nodePassword = await this.nodeService.getNodePassword(item2.ip)
          accounts[address] = await mapp2pProtocolHelper.encrypt(item2.secret, nodePassword)
        }
        const res = await this.api.batchAddNodeIdentity({
          hostname:'xxxxxx',
          magic: this.chainInfo.magic,
          accounts,
        })
        if (res.code === 0) {
          this.showResDetail(res)
        } else {
          this.snackBar.error(`r_${res.code}`)
        }
      
    } catch (e) {
      this.errorMessage = e
    }
  }

  ngOnDestroy() {
    try {
      this.delegateInput.nativeElement.onchange = null
    } catch (e) {
      console.log('node input no init')
    }
  }
}
