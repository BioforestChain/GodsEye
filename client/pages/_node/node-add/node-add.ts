import { Component, NgZone, ViewChild } from '@angular/core'
import { LoadingController, ViewWillLeave, NavController, ViewWillEnter } from '@ionic/angular'
import { Api } from '@app/app.api'
import { SnackBar } from '@helpers/snackbar'
import { AppService, ChainInfo } from '@app/app.service'
import { NodeService } from '@pages/_node/node.service'
import { FormBuilder, FormControl, FormGroup, FormGroupDirective, Validators } from '@angular/forms'
import { cryptoSha256, getFileJson, guid, hostReg, nodePasswordReg } from '@helpers/utils'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { ADD_NODE_STATUS, FILE_SIZE_LIMIT } from '@helpers/constants'
import { animate, trigger, state, style, transition } from '@angular/animations'

import './node-add.scss'
import { enterLeaveAnimation, stepAnimation } from '@helpers/animations'
import { Subscription } from 'rxjs'

@Component({
  selector: 'node-add',
  templateUrl: 'node-add.html',
  animations: [enterLeaveAnimation, stepAnimation],
})
export class NodeAdd implements ViewWillEnter, ViewWillLeave {
  result = {
    successInfo: [],
    failInfo: [],
    successCount: 0,
    failCount: 0,
  }
  step: 1 | 2 | 3 | 4 = 1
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
    private zone: NgZone,
    private fb: FormBuilder
  ) {}
  @ViewChild('nodeBox') nodeBox
  @ViewChild('nodeInput') nodeInput
  node: null | File
  errorMessage: null | string
  chainInfo: ChainInfo = this.appService.getChainInfo()
  backEventSub: Subscription
  loading = false
  get canSubmitBatch() {
    if (this.errorMessage) return false
    if (!this.node) return false
    return true
  }
  get canSubmit() {
    return this.form.status === 'VALID'
  }
  @ViewChild(FormGroupDirective) formDirective
  form = new FormGroup({})
  groups: { key: string; isShowPassword: boolean }[] = []
  ionViewWillEnter() {
    this.backEventSub = this.appService.backEvent.subscribe(event => {
      event.detail.register(10, next => {
        this.zone.run(() => {
          this.back()
        })
      })
    })
    this.addGroup()
  }
  ionViewWillLeave() {
    if (this.backEventSub) this.backEventSub.unsubscribe()
  }
  addGroup() {
    if (this.groups.length >= 20) {
      this.snackBar.info('每次最多只能新增20个')
      return
    }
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
    this.groups.splice(this.groups.findIndex((item) => item.key === key), 1)
    this.form.removeControl(key)
  }
  
  async submit() {
    if (this.form.status === 'INVALID') return
    const nodes = []
    this.groups.forEach((item) => {
      nodes.push(this.form.value[item.key])
    })
    this.batchAddNode(nodes)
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
  async submitBatch() {
    if (!this.node) return
    this.loading = true
    try {
      const json: any = await getFileJson(this.node)
      console.log(json)
      const nodes = []
      // 如果 autoGroup, 所有节点公用密码
      if (json.autoGroup) {
        const { hosts, password } = json
        if (!Array.isArray(hosts) || hosts.length === 0) return (this.errorMessage = '未读取到节点')
        if (!password) return (this.errorMessage = '未读取到矿及密码')
        for (const host of hosts) {
          nodes.push({ host, password })
        }
      } else {
        const peers = json.peers
        for (const peer of peers) {
          const { host, password, name } = peer
          nodes.push({ host, password, name })
        }
      }
      if (nodes.length === 0) return (this.errorMessage = '文件格式不对，未读取到节点内容')
      this.batchAddNode(nodes)
    } catch (e) {
      console.error(e)
      this.errorMessage = '文件解析失败'
    } finally {
      this.loading = false
    }
  }
  async batchAddNode(nodes) {
    this.loading = true
    const cryptoNodes = []
    for (const item of nodes) {
      cryptoNodes.push({
        host: item.host,
        password: await cryptoSha256(item.password),
        name: item.name,
      })
    }
    const params = {
      gensisBlockSignature: this.chainInfo.gensisBlockSignature,
      bnid: this.chainInfo.bnid,
      nodes: cryptoNodes,
    }
    let res = null;
    try {
      res = await this.api.batchAddNode(params)
    } catch {
      this.loading = false;
    }
    this.loading = false
    if (res.code === 0) {
      // 处理返回结果
      this.result.successInfo = res.data[ADD_NODE_STATUS.ADD_NODE_SUCCESS] || []
      this.result.failInfo = res.data[ADD_NODE_STATUS.ADD_NODE_FAIL] || []
      this.result.successCount = this.result.successInfo.length
      this.result.failCount = this.result.failInfo.length
      // 聚合添加成功的节点写入数据库
      const successList = []
      this.result.successInfo.forEach((item) => {
        // 返回成功的列表里没有矿机密码，要从源nodes找一下
        successList.push({
          password: nodes.find((item2) => item2.host === item.host).password,
          host: item.host.split(':')[0],
          _id: item._id
        })
      })
      await this.nodeService.addNodes(successList)
      this.nodeService.updateNodeList()
      this.step = 3
    } else {
      this.snackBar.error(`r_${res.code}`)
    }
  }
  showFail() {
    if (this.result.failCount === 0) return
    this.step = 4
  }
  back() {
    if (this.step === 4) {
      this.step = 3
    } else {
      this.nav.back()
    }
  }
}
