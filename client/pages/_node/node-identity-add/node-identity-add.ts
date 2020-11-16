import { Component, ViewChild } from '@angular/core'

import './node-identity-add.scss'
import { Api } from '@app/app.api'
import { SnackBar } from '@helpers/snackbar'
import { Router, ActivatedRoute } from '@angular/router'
import { AppService, ChainInfo } from '@app/app.service'
import { LoadingController, ViewDidEnter, ViewWillEnter, ViewWillLeave, NavController } from '@ionic/angular'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { NodeService } from '../node.service'
import { FILE_SIZE_LIMIT } from '@helpers/constants'
import { getAddressFromSecret, ipPortReg, cryptoSha256, hwKeyInterceptor } from '@helpers/utils'
import { mapp2pProtocolHelper } from '@helpers/mapp2p-protocol'
import { DBNodes } from '@helpers/db'
import { AbstractControl, FormGroupDirective, FormGroup, FormControl, Validators } from '@angular/forms'
import { enterLeaveAnimation } from '@helpers/animations'

interface ApiResult<T> {
  code: number
  data: T
}
interface BatchAddNodeIdentityResult {
  successCount: number
  failCount: number
  succInfo: {
    hostname: string
    port: number
    message: string
    data: {
      delegateAddress: string
      delegateAddTime: number
      address: string
    }
  }[]
  failInfo: {
    hostname: string
    port: number
    message: string
    data: {
      success: false
      error: Object
      errorMessage: string
      address: string
    }
  }[]
}

@Component({
  selector: 'node-identity-add',
  templateUrl: 'node-identity-add.html',
  animations: [enterLeaveAnimation],
})
export class NodeIdentityAdd implements ViewWillEnter, ViewDidEnter, ViewWillLeave {
  pageStatus: 'input' | 'result' = 'input'
  mode: 'batch' | 'single' = 'batch'
  result: BatchAddNodeIdentityResult
  step: 1 | 2 | 3 = 1
  secretPrefix = 'secretKey'
  secretIndex = 0
  isShowPassword = false
  gensisBlockSignature = this.appService.getChainInfo().gensisBlockSignature
  serverName = this.appService.getServerInfo().name

  constructor(
    private api: Api,
    public nav: NavController,
    private snackBar: SnackBar,
    private route: ActivatedRoute,
    private loadingController: LoadingController,
    private appService: AppService,
    private nodeService: NodeService,
    private dbNodes: DBNodes
  ) {}
  @ViewChild('identityBox') identityBox
  @ViewChild('identityInput') identityInput
  identity: null | File
  errorMessage: null | string
  @ViewChild('scroller') scroller
  get canSubmitBatch() {
    if (this.errorMessage) return false
    if (!this.identity) return false
    return true
  }
  get canSubmit() {
    return this.form.status === 'VALID'
  }
  get viewResultListPage() {
    return this.step === 3
  }
  secretKeys: { name: string; ctrl: AbstractControl; removing: boolean; index: number }[] = []
  @ViewChild(FormGroupDirective) formDirective
  form = new FormGroup({
    nodeIp: new FormControl('', [Validators.required, Validators.pattern(ipPortReg)]),
  })
  chainInfo: ChainInfo = this.appService.getChainInfo()
  host
  setRemoving(s, event) {
    s.removing = true
    event.stopPropagation()
    this.secretKeys.forEach((item) => {
      if (s !== item) item.removing = false
    })
  }
  ionViewWillEnter() {
    hwKeyInterceptor.setOnBackButtonEventHandler(this.back.bind(this))
    const id = this.route.snapshot.paramMap.get('id')
    this.nodeService.nodeListObservable.subscribe((list) => {
      const node = list.find((x) => x._id === id)
      if (node) {
        this.host = node.hostname
      }
    })
  }
  ionViewDidEnter() {
    this.form.controls['nodeIp'].disable()
    if (this.host !== 'null') {
      this.form.controls['nodeIp'].setValue(this.host)
    }
    this.addSecretKey()
    // window.addEventListener(clickEvent, this.resetRemoving)
  }
  resetRemoving = () => {
    this.secretKeys.forEach((s) => (s.removing = false))
  }
  handleFileChange(f) {
    if (!f) {
      return
    }
    this.identity = f
    this.errorMessage = null
    if (this.identity && this.identity.size > FILE_SIZE_LIMIT) {
      this.errorMessage = 'fileSizeExceed'
    }
  }
  ionViewWillLeave() {
    hwKeyInterceptor.setOnBackButtonEventHandler(null)
    if (this.formDirective) {
      this.formDirective.resetForm()
    }
    this.step = 1
    this.identity = null
    this.errorMessage = null
    this.secretIndex = 0
  }
  addSecretKey() {
    const c = new FormControl('', [Validators.required])
    this.secretIndex++
    const index = this.secretIndex
    const name = `${this.secretPrefix}_${index}`
    const item = { name, ctrl: c, removing: false, index }
    this.secretKeys.splice(0, 0, item)
    this.form.addControl(name, c)
    setTimeout(() => (this.scroller.nativeElement as HTMLDivElement).scrollIntoView({ block: 'end', behavior: 'smooth' }), 10)
  }

  deleteSecretKey(name: string) {
    if (this.secretKeys.length === 1) {
      return
    }
    const idx = this.secretKeys.findIndex((x) => x.name === name)
    if (idx >= 0) {
      this.secretKeys.splice(idx, 1)
      this.form.removeControl(name)
    }
  }

  errorList
  showFail(flag) {
    if (flag === 'failInfo') {
      this.errorList = this.result.failInfo
    }

    this.step = 3
  }
  back() {
    if (this.step === 3) {
      this.result = null
      this.step = 2
    } else {
      if (this.host) {
        this.nav.back()
      } else {
        this.nav.navigateBack(['node', 'list'])
      }
    }
  }
  async doSubmit(secrets: string[]) {
    const node = await this.nodeService.getDbNode(this.host)
    if (!node) {
      this.snackBar.error('本地节点不存在')
      return
    }
    const accounts = {}
    for (const secret of secrets) {
      if (Array.isArray(secret)) {
        const address = await getAddressFromSecret(secret[0], this.chainInfo.bnid)
        accounts[address] = {
          key: await mapp2pProtocolHelper.encrypt(node.password, secret[0]),
          secondKey: await mapp2pProtocolHelper.encrypt(node.password, secret[1]),
        }
      } else {
        const address = await getAddressFromSecret(secret, this.chainInfo.bnid)
        accounts[address] = { key: await mapp2pProtocolHelper.encrypt(node.password, secret) }
      }
    }

    const params = {
      gensisBlockSignature: this.chainInfo.gensisBlockSignature,
      hostname: this.host,
      accounts,
    }
    const res = await this.api.addNodeIdentity(params)
    if (res.code === 0) {
      this.nodeService.updateNodeList()
      this.result = res.data
      this.step = 2
    } else {
      this.snackBar.error(`r_${res.code}`)
    }
  }
  @asyncLoadingGenerator()
  async submit() {
    if (this.form.status === 'INVALID') return
    const secrets = Object.keys(this.form.value).map((x) => this.form.value[x])
    await this.doSubmit(secrets)
  }
  getErrorMessage(item) {
    if (item.code) {
      return `r_${item.code}`
    }
    return item.message || '未知错误'
  }

  @asyncLoadingGenerator()
  async submitBatch() {
    if (!this.identity) return
    try {
      const json: any = await new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.readAsText(this.identity)
        reader.onload = function(event) {
          if (typeof event.target.result === 'string') {
            try {
              const res = JSON.parse(event.target.result)
              resolve(res)
            } catch (e) {
              reject('导入失败，文件格式错误')
            }
          } else {
            reject('文件读取失败')
          }
        }
      })
      console.log(json)

      if (!Array.isArray(json)) return (this.errorMessage = '文件格式不对，未读取到数组')
      if (json.length === 0) {
        return (this.errorMessage = '文件格式不对，未读取到身份内容')
      }
      await this.doSubmit(json)
    } catch (e) {
      console.error(e)
      this.errorMessage = '文件解析失败'
    }
  }
}
