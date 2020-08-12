import { Component, ViewChild, Input } from '@angular/core'
import './node-add-secret.scss'
import { Router } from '@angular/router'
import { Api } from '@app/app.api'
import { SnackBar } from '@helpers/snackbar'
import { LoadingController } from '@ionic/angular'
import { AppService, ChainInfo } from '@app/app.service'
import { AbstractControl, FormGroup, FormControl, Validators } from '@angular/forms'
import { ipPortReg, getAddressFromSecret } from '@helpers/utils'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { mapp2pProtocolHelper } from '@helpers/mapp2p-protocol'

@Component({
  selector: 'node-add-secret',
  templateUrl: 'node-add-secret.html',
})
export class NodeAddSecret {
  constructor(private api: Api, private router: Router, private snackBar: SnackBar, private loadingController: LoadingController, private appService: AppService) {
  }
  @ViewChild('delegateBox') delegateBox
  @ViewChild('delegateInput') delegateInput
  @Input() ip: 'string'
  delegate: null | File
  errorMessage: null | string
  get canSubmitBatch() {
    if (this.errorMessage) return false
    if (!this.delegate) return false
    return true
  }

  secretKeys: { name: string; ctrl: AbstractControl; removing: boolean; index: number }[] = []

  chainInfo: ChainInfo = this.appService.getChainInfo()

  ngAfterViewInit() {
    this.delegateInput.nativeElement.onchange = (event) => {
      this.delegate = event.target.files[0]
      this.errorMessage = null
    }
  }


  @asyncLoadingGenerator()
  async getFileContent(event) {

  }

  ngOnDestroy() {
    this.delegateInput.nativeElement.onchange = null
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
            accounts[address] = await mapp2pProtocolHelper.encrypt(item2.secret, '123456')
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
