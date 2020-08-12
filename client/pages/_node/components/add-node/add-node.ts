import { Component, AfterViewInit, OnDestroy, ViewChild, Input, Output, EventEmitter, OnInit } from '@angular/core'
import { Router } from '@angular/router'
import { LoadingController } from '@ionic/angular'

import { SnackBar } from '@helpers/snackbar'
import { Api } from '@app/app.api'
import './add-node.scss'
import { FormGroup, FormControl, Validators, AbstractControl } from '@angular/forms'
import { ipPortReg, passwordReg, nodePasswordReg, ipReg, cryptoSha256 } from '@helpers/utils'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { AppService, ChainInfo } from '@app/app.service'

import { getAddressFromSecret } from '@helpers/utils'
import { mapp2pProtocolHelper } from '@helpers/mapp2p-protocol'
import { getHexFromArrayBuffer } from '@bfchain/util-encoding-hex'
import { NodeService } from '@pages/_node/node.service'
export type AddNodeEvents = 'secretKeyAdded' | 'secretKeyRemoved'

@Component({
  selector: 'add-node',
  templateUrl: 'add-node.html',
})
export class AddNode implements AfterViewInit, OnDestroy {
  constructor(
    private api: Api,
    private router: Router,
    private snackBar: SnackBar,
    private loadingController: LoadingController,
    private appService: AppService,
    private nodeService: NodeService
  ) {}
  @ViewChild('nodeBox') nodeBox
  @ViewChild('nodeInput') nodeInput
  @Input() mode: 'batch' | 'single' = 'batch'
  @Output() done = new EventEmitter()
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
    nodeName: new FormControl('', [Validators.required, Validators.maxLength(12), Validators.minLength(2)]),
  })
  chainInfo: ChainInfo = this.appService.getChainInfo()

  ngAfterViewInit() {
    this.nodeInput.nativeElement.onchange = event => {
      this.node = event.target.files[0]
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
    await this.nodeService.addNode({ ip: params.host, password: params.password })
    const res = await this.api.addNode(params)
    if (res.code === 0) {
      this.showResDetail(res)
    } else {
      this.snackBar.error(`r_${res.code}`)
    }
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

      if (!Array.isArray(json)) return (this.errorMessage = '文件格式不对，未读取到数组')
      const params = {
        magic: this.chainInfo.magic,
        bnid: this.chainInfo.bnid,
        nodes: [],
      }
      for (const item of json) {
        if (!item.ip || !ipReg.test(item.ip) || !item.password || !passwordReg.test(item.password) || !Array.isArray(item.accounts)) continue
        // if (!json.ip) return this.errorMessage = '文件格式不对，未读取到 ip'
        // if (!ipReg.test(json.ip)) return this.errorMessage = 'ip 格式错误'
        // if (!json.password) return this.errorMessage = '文件格式不对，未读取到节点密码'
        // if (!passwordReg.test(json.password)) return this.errorMessage = '节点密码格式错误'
        // if (!Array.isArray(json.secret)) return this.errorMessage = '文件格式不对，未读取到私钥'
        const accounts = {}
        for (const item2 of item.accounts) {
          const address = await getAddressFromSecret(item2.secret)
          accounts[address] = await mapp2pProtocolHelper.encrypt(item2.secret, item.password)
        }
        const p = {
          host: item.host,
          name: item.name,
          password: await cryptoSha256(item.password),
          accounts,
        }
        await this.nodeService.addNode({ ip: p.host, password: p.password })
        params.nodes.push(p)
      }
      if (params.nodes.length === 0) return (this.errorMessage = '文件格式不对，未读取到节点内容')
      const res = await this.api.batchAddNode(params)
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
      this.nodeInput.nativeElement.onchange = null
    } catch (e) {
      console.log('node input no init')
    }
  }
}
