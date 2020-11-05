import { Component, ViewChild } from '@angular/core'

import { LoadingController, ViewDidEnter, ViewWillLeave, NavController, ViewWillEnter } from '@ionic/angular'

import './node-add.scss'
import { Api } from '@app/app.api'
import { SnackBar } from '@helpers/snackbar'
import { AppService, ChainInfo } from '@app/app.service'
import { NodeService } from '@pages/_node/node.service'
import { AbstractControl, FormControl, FormGroup, FormGroupDirective, Validators } from '@angular/forms'
import { cryptoSha256, getAddressFromSecret, hostReg, ipPortReg, nodePasswordReg } from '@helpers/utils'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { mapp2pProtocolHelper } from '@helpers/mapp2p-protocol'

import { ADD_NODE_STATUS, clickEvent, FILE_SIZE_LIMIT } from '@helpers/constants'

@Component({
  selector: 'node-add',
  templateUrl: 'node-add.html',
})
export class NodeAdd implements ViewWillEnter, ViewWillLeave {
  pageStatus: 'input' | 'result' = 'input'
  mode: 'batch' | 'single' = 'batch'
  result = {
    successInfo: [],
    failInfo: [],
    bindFailInfo: [],
    successCount: 0,
    failCount: 0,
    bindFailInfoCount: 0,
  }
  step: 1 | 2 | 3 = 1
  secretPrefix = 'secretKey'
  secretIndex = 0
  isShowPassword = false
  gensisBlockSignature = this.appService.getChainInfo().gensisBlockSignature
  serverName = this.appService.getServerInfo().name

  constructor(
    private api: Api,
    private nav: NavController,
    private snackBar: SnackBar,
    private loadingController: LoadingController,
    private appService: AppService,
    private nodeService: NodeService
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
  @ViewChild('scroller') scroller
  form = new FormGroup({
    nodeIp: new FormControl('', [Validators.required, Validators.pattern(hostReg)]),
    nodePassword: new FormControl('', [Validators.required, Validators.pattern(nodePasswordReg)]),
    nodeName: new FormControl('', [Validators.maxLength(16), Validators.minLength(2)]),
  })
  chainInfo: ChainInfo = this.appService.getChainInfo()
  handleFileChange(f) {
    if (!f) {
      return
    }
    this.node = f
    this.errorMessage = null
    if (this.node && this.node.size > FILE_SIZE_LIMIT) {
      this.errorMessage = 'fileSizeExceed'
    }
  }
  ionViewWillEnter() {
    // window.addEventListener(clickEvent, this.resetRemoving)
  }
  resetRemoving = () => {
    this.secretKeys.forEach(s => s.removing = false)
  }
  ionViewWillLeave() {
    if (this.formDirective) {
      this.formDirective.resetForm()
    }
    this.step = 1
    this.node = null
    this.errorMessage = null
    this.secretIndex = 0
    // window.removeEventListener(clickEvent, this.resetRemoving)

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
  setRemoving(s, event) {
    s.removing = true
    event.stopPropagation()
    this.secretKeys.forEach(item => {
      if (s !== item) item.removing = false
    })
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
    this.result.failCount = this.result.failInfo.length
    this.result.bindFailInfoCount = this.result.bindFailInfo.length
    this.step = 2
  }
  errorList
  showFail(flag) {
    if (flag === 'failInfo') {
      if (this.result.failCount === 0) return
      this.errorList = this.result.failInfo
    }
    if (flag === 'bindFailInfo') {
      if (this.result.bindFailInfoCount === 0) return
      this.errorList = this.result.bindFailInfo
    }
    this.step = 3
  }
  back() {
    if (this.step === 3) {
      this.step = 2
    } else {
      this.nav.back()
    }
  }
  @asyncLoadingGenerator()
  async submit() {
    if (this.form.status === 'INVALID') return
    const value = this.form.value
    const accounts = {}
    // 单个添加不支持二次密码
    for (const item of Object.keys(value)) {
      if (item.includes(this.secretPrefix)) {
        const address = await getAddressFromSecret(value[item], this.chainInfo.bnid)
        accounts[address] = {
          key: await mapp2pProtocolHelper.encrypt(value.nodePassword, value[item]),
        }
      }
    }
    const params = {
      gensisBlockSignature: this.chainInfo.gensisBlockSignature,
      bnid: this.chainInfo.bnid,
      host: value.nodeIp,
      password: await cryptoSha256(value.nodePassword),
      name: value.nodeName,
      accounts,
    }
    if (!value.nodeName || value.nodeName.length === 0) {
      delete params.name
    }
    const res = await this.api.addNode(params)
    if (res.code === 0) {
      if (res.data.status === ADD_NODE_STATUS.ADD_NODE_AND_BIND_ACCOUNT_SUCCESS) {
        this.snackBar.success('添加节点成功')
        await this.nodeService.addNode({ _id: res.data._id, host: params.host.split(':')[0], password: value.nodePassword })
        this.nodeService.updateNodeList()
        this.nav.back()
      }
      if (res.data.status === ADD_NODE_STATUS.ADD_NODE_FAIL) {
        this.snackBar.error('添加节点失败')
      }
      if (res.data.status === ADD_NODE_STATUS.ADD_NODE_SUCCESS_BIND_ACCOUNT_FAIL) {
        this.snackBar.success('添加节点成功,但没绑定受托人')
        await this.nodeService.addNode({_id: res.data._id, host: params.host.split(':')[0], password: value.nodePassword })
        this.nodeService.updateNodeList()
        this.nav.back()
      }
    } else {
      this.snackBar.error(`r_${res.code}`)
    }
  }

  @asyncLoadingGenerator()
  async submitBatch() {
    if (!this.node) return
    try {
      const json: {
        autoGroup: boolean
        host: string[]
        password: string
        secrets: (string | string[])[]
        peers: {
          host: string
          password: string
          name?: string
          secrets: (string | string[])[]
        }[]
      } = await new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.readAsText(this.node)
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

      // if (!Array.isArray(json)) return (this.errorMessage = '文件格式不对，未读取到数组')
      const params = {
        gensisBlockSignature: this.chainInfo.gensisBlockSignature,
        bnid: this.chainInfo.bnid,
        nodes: [],
      }

      if (json.autoGroup) {
        const { host, password, secrets } = json
        if (!Array.isArray(host) || host.length === 0) return (this.errorMessage = '自动分组失败，未读取到节点')
        if (!Array.isArray(secrets) || secrets.length === 0) return (this.errorMessage = '自动分组失败，未读取到私钥')
        if (!password) return (this.errorMessage = '自动分组失败，未读取到矿及密码')

        const AllHost = host.length
        const AllSecret = secrets.length

        if (AllHost > AllSecret) return (this.errorMessage = '自动分组失败，私钥数应多于节点数')
        const aveCount = Math.floor(AllSecret / AllHost)
        let begin = 0
        for (let i = 0; i < host.length; i++) {
          const p = host[i]
          const accounts: { [address: string]: { key: string; secondKey?: string } } = {}
          // secrets.slice(aveCount, aveCount + aveCount)
          // 平均分配节点，多余的给最后一台
          for (const _secret of secrets.slice(begin, i === host.length - 1 ? undefined : begin + aveCount)) {
            if (Array.isArray(_secret)) {
              const address = await getAddressFromSecret(_secret[0], this.chainInfo.bnid)
              accounts[address] = {
                key: await mapp2pProtocolHelper.encrypt(password, _secret[0]),
                secondKey: await mapp2pProtocolHelper.encrypt(password, _secret[1]),
              }
            } else {
              const address = await getAddressFromSecret(_secret, this.chainInfo.bnid)
              accounts[address] = { key: await mapp2pProtocolHelper.encrypt(password, _secret) }
            }
          }
          const node = {
            host: p,
            password: await cryptoSha256(password),
            accounts,
          }
          params.nodes.push(node)
          begin += aveCount
        }
      } else {
        const peers = json.peers
        for (const item of peers) {
          if (!item.host || !item.password || !Array.isArray(item.secrets)) continue
          const accounts: { [address: string]: { key: string; secondKey?: string } } = {}
          for (const item2 of item.secrets) {
            if (Array.isArray(item2)) {
              const address = await getAddressFromSecret(item2[0], this.chainInfo.bnid)
              accounts[address] = {
                key: await mapp2pProtocolHelper.encrypt(item.password, item2[0]),
                secondKey: await mapp2pProtocolHelper.encrypt(item.password, item2[1]),
              }
            } else {
              const address = await getAddressFromSecret(item2, this.chainInfo.bnid)
              accounts[address] = { key: await mapp2pProtocolHelper.encrypt(item.password, item2) }
            }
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
      }
      if (params.nodes.length === 0) return (this.errorMessage = '文件格式不对，未读取到节点内容')
      const res = await this.api.batchAddNode(params)
      if (res.code === 0) {
        this.showResDetail(res)
        const successList = []
        ;[].concat(this.result.successInfo, this.result.bindFailInfo).forEach(item => {
          // 返回成功的列表里没有矿机密码，要从源json找一下
          if (json.autoGroup) {
            successList.push({
              password: json.password,
              host: item.host.split(':')[0],
            })
          } else {
            for (const item2 of json.peers) {
              if (item.host === item2.host) {
                successList.push({
                  password: item2.password,
                  host: item.host.split(':')[0],
                })
              }
            }
          }
        })
        await this.nodeService.addNodes(successList)
        this.nodeService.updateNodeList()
      } else {
        this.snackBar.error(`r_${res.code}`)
      }
    } catch (e) {
      console.error(e)
      this.errorMessage = '文件解析失败'
    }
  }
}
