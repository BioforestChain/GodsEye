import { Component, AfterViewInit, OnDestroy, ViewChild, Input, Output, EventEmitter, OnInit } from '@angular/core'
import { Router } from '@angular/router'
import { LoadingController } from '@ionic/angular'

import { SnackBar } from '@helpers/snackbar'
import { Api } from '@app/app.api'
import './add-node.scss'
import { FormGroup, FormControl, Validators, AbstractControl } from '@angular/forms'
import { ipPortReg, passwordReg, nodePasswordReg, ipReg } from '@helpers/utils'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { AppService, ChainInfo } from '@app/app.service'

import { getAddressFromSecret } from '@helpers/utils'
import { mapp2pProtocolHelper } from '@helpers/mapp2p-protocol'
import { getHexFromArrayBuffer } from '@bfchain/util-encoding-hex'
export type AddNodeEvents = 'secretKeyAdded' | 'secretKeyRemoved'

@Component({
  selector: 'add-node',
  templateUrl: 'add-node.html',
})
export class AddNode implements AfterViewInit, OnDestroy {
  constructor(private api: Api, private router: Router, private snackBar: SnackBar, private loadingController: LoadingController, private appService: AppService) {
  }
  @ViewChild('nodeBox') nodeBox
  @ViewChild('nodeInput') nodeInput
  @Input() mode: 'batch' | 'single' = 'batch'
  @Input() ip: 'string'
  node: null | File
  errorMessage: null | string
  get canSubmitBatch() {
    if (this.errorMessage) return false
    if (!this.node) return false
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
  })
  chainInfo: ChainInfo = this.appService.getChainInfo()

  ngAfterViewInit() {
    this.nodeInput.nativeElement.onchange = (event) => {
      this.node = event.target.files[0]
      this.errorMessage = null
    }
  }

  reset(field: string) {
    this.form.controls[field].reset('')
  }

  @asyncLoadingGenerator()
  async getFileContent(event) {

  }

  ngOnDestroy() {
    this.nodeInput.nativeElement.onchange = null
  }

  addSecretKey() {
    const c = new FormControl('', [Validators.required])
    const index = this.secretKeys.length + 1
    const name = `secretKey${index}`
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

  @asyncLoadingGenerator()
  async submit() {

  }

  @asyncLoadingGenerator()
  async submitBatch() {
    if (!this.node) return
    const reader = new FileReader()
    reader.readAsText(this.node)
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
      if (!this.ip) {
        if (!Array.isArray(json)) return this.errorMessage = '文件格式不对，未读取到数组'
        // if (!json.ip) return this.errorMessage = '文件格式不对，未读取到 ip'
        // if (!ipReg.test(json.ip)) return this.errorMessage = 'ip 格式错误'
        // if (!json.password) return this.errorMessage = '文件格式不对，未读取到节点密码'
        // if (!passwordReg.test(json.password)) return this.errorMessage = '节点密码格式错误'
        // if (!Array.isArray(json.secret)) return this.errorMessage = '文件格式不对，未读取到私钥'
        const params = {
          magic: this.chainInfo.magic,
          bnid: this.chainInfo.bnid,
          nodes: []
        }
        for (const item of json) {
          const accounts = {}
          for (const item2 of item.accounts) {
            const address = await getAddressFromSecret(item2.secret)
            accounts[address] = await mapp2pProtocolHelper.aes256Encrypt(item2.secret, '123456')
          }
          params.nodes.push({
            host: item.host,
            name: item.name,
            password: item.password,
            accounts,
          })
        }
        const res = await this.api.batchAddNode(params)
        debugger
      }
      if (this.ip) {
        if (!json.secret) this.errorMessage = '文件格式不对，未读取到私钥'
      }


    } catch (e) {
      this.errorMessage = e
    }
  }
}
