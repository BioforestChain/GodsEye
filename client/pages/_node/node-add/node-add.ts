import { Component, ViewChild } from '@angular/core'

import { LoadingController, ViewDidEnter, ViewWillLeave, NavController, ViewWillEnter } from '@ionic/angular'

import './node-add.scss'
import { Api } from '@app/app.api'
import { SnackBar } from '@helpers/snackbar'
import { AppService, ChainInfo } from '@app/app.service'
import { NodeService } from '@pages/_node/node.service'
import { AbstractControl, FormBuilder, FormControl, FormGroup, FormGroupDirective, Validators } from '@angular/forms'
import { cryptoSha256, getAddressFromSecret, guid, hostReg, ipPortReg, nodePasswordReg } from '@helpers/utils'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { mapp2pProtocolHelper } from '@helpers/mapp2p-protocol'

import { ADD_NODE_STATUS, FILE_SIZE_LIMIT } from '@helpers/constants'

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
    private nodeService: NodeService,
    private fb: FormBuilder
  ) {}
  @ViewChild('nodeBox') nodeBox
  @ViewChild('nodeInput') nodeInput
  node: null | File
  errorMessage: null | string
  chainInfo: ChainInfo = this.appService.getChainInfo()
  get canSubmitBatch() {
    if (this.errorMessage) return false
    if (!this.node) return false
    return true
  }
  get canSubmit() {
    return this.form.status === 'VALID'
  }
  @ViewChild(FormGroupDirective) formDirective
  @ViewChild('scroller') scroller
  form = new FormGroup({})
  groups: { key: string, isShowPassword: boolean }[] = []
  ionViewWillEnter() {
    this.addGroup()
  }
  ionViewWillLeave() {
  }
  addGroup() {
    const current = guid()
    this.groups.push({ isShowPassword: false, key: current })
    const group = this.fb.group({
      host: new FormControl('', [Validators.required, Validators.pattern(hostReg)]),
      password: new FormControl('', [Validators.required, Validators.pattern(nodePasswordReg)]),
      name: new FormControl('', [Validators.maxLength(16), Validators.minLength(2)]),
    })
    this.form.addControl(current, group)
  }
  removeGroup(key) {
    this.groups.splice(this.groups.findIndex(item => item.key === key), 1)
  }
  @asyncLoadingGenerator()
  async submit() {
    if (this.form.status === 'INVALID') return
    const value = this.form.value
    const params = {
      gensisBlockSignature: this.chainInfo.gensisBlockSignature,
      bnid: this.chainInfo.bnid,
      nodes: []
    }
    this.groups.forEach(item => {
      params.nodes.push(this.form.value[item.key])
    })
    const res = await this.api.batchAddNode(params)

  }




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
