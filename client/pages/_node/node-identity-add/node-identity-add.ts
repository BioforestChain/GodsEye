import { Component, ViewChild } from '@angular/core'
import './node-identity-add.scss'
import { Api } from '@app/app.api'
import { AppService, ChainInfo } from '@app/app.service'
import { SnackBar } from '@helpers/snackbar'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { LoadingController, ViewWillEnter, ViewWillLeave, NavController } from '@ionic/angular'
import { NodeService } from '@pages/_node/node.service'
import { FormBuilder, FormControl, FormGroup, FormGroupDirective, Validators } from '@angular/forms'
import { getAddressFromSecret, getFileJson, guid } from '@helpers/utils'
import { FILE_SIZE_LIMIT } from '@helpers/constants'
import { DB } from '@helpers/db'
import { mapp2pProtocolHelper } from '@helpers/mapp2p-protocol'
import { enterLeaveAnimation, stepAnimation } from '@helpers/animations'

@Component({
  selector: 'node-identity-add',
  templateUrl: 'node-identity-add.html',
  animations: [enterLeaveAnimation, stepAnimation],

})
export class NodeIdentityAdd implements ViewWillEnter, ViewWillLeave {
  result = {
    successInfos: [],
    failInfos: [],
  }
  step: 1 | 2 | 3 | 4 = 1
  isShowPassword = false
  serverName = this.appService.getServerInfo().name
  chainInfo: ChainInfo = this.appService.getChainInfo()
  userInfo = this.appService.getUserInfo()

  constructor(
    private api: Api,
    private nav: NavController,
    private snackBar: SnackBar,
    private loadingController: LoadingController,
    private appService: AppService,
    private nodeService: NodeService,
    private fb: FormBuilder,
    private db: DB
  ) {}
  @ViewChild('nodeBox') nodeBox
  @ViewChild('nodeInput') nodeInput
  file: null | File
  errorMessage: null | string
  loading = false
  get canSubmitBatch() {
    if (this.errorMessage) return false
    if (!this.file) return false
    return true
  }
  get canSubmit() {
    return this.form.status === 'VALID'
  }
  @ViewChild(FormGroupDirective) formDirective
  form = new FormGroup({})
  groups: { key: string }[] = []
  ionViewWillEnter() {
    this.addGroup()
  }
  ionViewWillLeave() {
  }
  get canAddGroup() {
    return this.groups.length >= 20
  }
  addGroup() {
    const current = guid()
    this.groups.push({ key: current })
    const group = this.fb.group({
      secret: new FormControl('', [Validators.required]),
      secondSecret: new FormControl(''),
    })
    this.form.addControl(current, group)
  }
  removeGroup(key) {
    this.groups.splice(this.groups.findIndex((item) => item.key === key), 1)
    this.form.removeControl(key)
  }
  
  async submit() {
    if (this.form.status === 'INVALID') return
    const accounts = []
    this.groups.forEach((item) => {
      accounts.push(this.form.value[item.key])
    })
    this.batchAddIdentity(accounts)
  }
  handleFileChange(f) {
    if (!f) {
      return
    }
    this.file = f
    this.errorMessage = null
    if (this.file && this.file.size > FILE_SIZE_LIMIT) {
      this.errorMessage = 'fileSizeExceed'
    }
  }
  async submitBatch() {
    if (!this.file) return
    try {
      this.loading = true
      const json: any = await getFileJson(this.file)
      if (!Array.isArray(json)) return (this.errorMessage = '文件格式不对，未读取到任何身份')
      console.log(json)
      const accounts = []
      json.forEach(item => {
        if (Array.isArray(item)) {
          accounts.push({
            secret: item[0],
            secondSecret: item[1]
          })
        } else {
          accounts.push({
            secret: item,
          })
        }
      })
      if (accounts.length === 0) return (this.errorMessage = '文件格式不对，未读取到任何身份')
      this.batchAddIdentity(accounts)
    } catch (e) {
      console.error(e)
      this.errorMessage = '文件解析失败'
    } finally {
      this.loading = false
    }
  }
  
  async batchAddIdentity(accounts) {
    this.loading = true
    const identityDatas = {}
    const { password } = await this.db.users.getUser(this.userInfo.uid)
    for (const account of accounts) {
      const address = await getAddressFromSecret(account.secret, this.chainInfo.bnid)
      identityDatas[address] = { encryptedSecret: await mapp2pProtocolHelper.encrypt(password, account.secret) }
      if (account.secondSecret) {
        identityDatas[address].encryptedSecondSecret = await mapp2pProtocolHelper.encrypt(password, account.secondSecret)
      }
    }
    const params = {
      gensisBlockSignature: this.chainInfo.gensisBlockSignature,
      identityDatas,
    }
    const res = await this.api.batchAddNodeIdentity(params)
    this.loading = false
    if (res.code === 0) {
      this.result = res.data
      this.step = 3
    } else {
      this.snackBar.error(`r_${res.code}`)
    }
  }
  showFail() {
    if (this.result.failInfos.length === 0) return
    this.step = 4
  }
  back(navBack?) {
    if (navBack) {
      this.nav.back()
      return
    }
    if (this.step === 4) {
      this.step = 3
    } else {
      this.nav.back()
    }
  }
}
