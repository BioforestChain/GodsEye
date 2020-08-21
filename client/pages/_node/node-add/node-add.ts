import { Component, EventEmitter, Input, OnDestroy, Output, ViewChild } from '@angular/core'

import { LoadingController, ViewDidEnter, ViewWillEnter, ViewWillLeave } from '@ionic/angular'

import './node-add.scss'
import { Api } from '@app/app.api'
import { Router } from '@angular/router'
import { SnackBar } from '@helpers/snackbar'
import { AppService, ChainInfo } from '@app/app.service'
import { NodeService } from '@pages/_node/node.service'
import { AbstractControl, FormControl, FormGroup, FormGroupDirective, Validators } from '@angular/forms'
import { cryptoSha256, getAddressFromSecret, ipPortReg, ipReg, passwordReg } from '@helpers/utils'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { mapp2pProtocolHelper } from '@helpers/mapp2p-protocol'

import { ADD_NODE_STATUS, FILE_SIZE_LIMIT } from '@helpers/constants'
import { DBNodes } from '@helpers/db'

@Component({
  selector: 'node-add',
  templateUrl: 'node-add.html',
})
export class NodeAdd implements ViewDidEnter, ViewWillLeave {
  pageStatus: 'input' | 'result' = 'input'
  mode: 'batch' | 'single' = 'batch'
  result = {
    successInfo: [],
    failInfo: [],
    bindFailInfo: [],
    successCount: 0,
    failCount: 0,
    bindFailInfoCount: 0
  }
  step: 1 | 2 | 3 = 1
  secretPrefix = 'secretKey'
  isShowPassword = false
  magic = this.appService.getChainInfo().magic
  serverName = this.appService.getServerInfo().name

  constructor(
    private api: Api,
    private router: Router,
    private snackBar: SnackBar,
    private loadingController: LoadingController,
    private appService: AppService,
    private nodeService: NodeService,
    private dbNodes: DBNodes,
  ) {}
  @ViewChild('nodeBox') nodeBox
  @ViewChild('nodeInput') nodeInput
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
  secretKeys: { name: string; ctrl: AbstractControl; removing: boolean; index: number }[] = []
  @ViewChild(FormGroupDirective) formDirective
  form = new FormGroup({
    nodeIp: new FormControl('', [Validators.required, Validators.pattern(ipPortReg)]),
    nodePassword: new FormControl('', [Validators.required]),
    nodeName: new FormControl('', [Validators.required, Validators.maxLength(12), Validators.minLength(2)]),
  })
  chainInfo: ChainInfo = this.appService.getChainInfo()
  ionViewDidEnter() {
    this.nodeInput.nativeElement.onchange = event => {
      this.node = event.target.files[0]
      this.errorMessage = null
      if(this.node && this.node.size>FILE_SIZE_LIMIT) {
        this.errorMessage = 'fileSizeExceed'
      }
    }
  }
  ionViewWillLeave() {
    if (this.nodeInput) {
      this.nodeInput.nativeElement.onchange = null
      this.nodeInput.nativeElement.value = ''
    }
    if (this.formDirective) {
      this.formDirective.resetForm()
    }
    this.step = 1
    this.node = null
    this.errorMessage = null
  }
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
    this.result.successInfo = res.data[ADD_NODE_STATUS.ADD_NODE_AND_BIND_ACCOUNT_SUCCESS] || []
    this.result.failInfo = res.data[ADD_NODE_STATUS.ADD_NODE_FAIL] || []
    this.result.bindFailInfo = res.data[ADD_NODE_STATUS.ADD_NODE_SUCCESS_BIND_ACCOUNT_FAIL] || []

    this.result.successCount = this.result.successInfo.length
    this.result.failCount = this.result.failInfo .length
    this.result.bindFailInfoCount = this.result.bindFailInfo.length
    this.step = 2
  }
  errorList
  showFail(flag) {
    if (flag === 'failInfo') {
      this.errorList = this.result.failInfo
    }
    if (flag === 'bindFailInfo') {
      this.errorList = this.result.bindFailInfo
    }
    this.step = 3
  }
  back() {
    if (this.step === 3) {
      this.step = 2
    } else {
      this.router.navigate(['node', 'list'])
    }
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
    const res = await this.api.addNode(params)
    if (res.code === 0) {
      if (res.data.status === ADD_NODE_STATUS.ADD_NODE_AND_BIND_ACCOUNT_SUCCESS) {
        this.snackBar.success('添加节点成功')
        await this.dbNodes.addNode({ host: params.host, password: value.password, magic: this.magic, serverName: this.serverName })
        this.router.navigate(['node', 'list'])
      }
      if (res.data.status === ADD_NODE_STATUS.ADD_NODE_AND_BIND_ACCOUNT_SUCCESS) {
        this.snackBar.error('添加节点失败')
      }
      if (res.data.status === ADD_NODE_STATUS.ADD_NODE_AND_BIND_ACCOUNT_SUCCESS) {
        this.snackBar.success('添加节点成功,但没绑定受托人')
        await this.dbNodes.addNode({ host: params.host, password: value.password, magic: this.magic, serverName: this.serverName })
        this.router.navigate(['node', 'list'])
      }
    } else {
      this.snackBar.error(`r_${res.code}`)
    }
  }

  @asyncLoadingGenerator()
  async submitBatch() {
    if (!this.node) return
    try {
      const json: any = await new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.readAsText(this.node)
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
        if (!item.host || !item.password || !Array.isArray(item.accounts)) continue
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
        const node = {
          host: item.host,
          name: item.name,
          password: await cryptoSha256(item.password),
          accounts,
        }
        // await this.nodeService.addNode({ ip: node.host, password: item.password })
        params.nodes.push(node)
      }
      if (params.nodes.length === 0) return (this.errorMessage = '文件格式不对，未读取到节点内容')
      const res = await this.api.batchAddNode(params)
      if (res.code === 0) {
        this.showResDetail(res)
        const successList = [];
        [].concat(this.result.successInfo, this.result.bindFailInfo).forEach(item => {
          for (const item2 of json) {
            if (item.host === item2.host) {
              successList.push({
                password: item2.password,
                magic: this.magic,
                serverName: this.serverName,
                host: item.host.split(':')[0]
              })
            }
          }
        })
        await this.dbNodes.addNodes(successList)
      } else {
        this.snackBar.error(`r_${res.code}`)
      }
    } catch (e) {
      this.errorMessage = e
    }
  }
}
