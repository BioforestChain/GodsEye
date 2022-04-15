import { Component, NgZone, ViewChild } from '@angular/core'
import './node-invalid.scss'
import { LoadingController, ViewWillEnter, ViewWillLeave, NavController } from '@ionic/angular'
import { Subscription } from 'rxjs'
import { AppService, ChainInfo } from '@app/app.service'
import { Api } from '@app/app.api'
import { FILE_SIZE_LIMIT, NODE_LIST_TYPE } from '@helpers/constants'
import { NodeService } from '@pages/_node/node.service'
import { FormControl, FormGroup, FormGroupDirective, Validators } from '@angular/forms'
import { cryptoSha256, getAddressFromSecret, nodePasswordReg } from '@helpers/utils'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { SnackBar } from '@helpers/snackbar'
import { mapp2pProtocolHelper } from '@helpers/mapp2p-protocol'
import { enterLeaveAnimation, stepAnimation } from '@helpers/animations'

@Component({
  selector: 'node-invalid',
  templateUrl: 'node-invalid.html',
  animations: [enterLeaveAnimation, stepAnimation],
})
export class NodeInvalid implements ViewWillEnter, ViewWillLeave {
  @ViewChild('input') input
  @ViewChild(FormGroupDirective) formDirective
  public form = new FormGroup({
    nodePassword: new FormControl('', [Validators.required, Validators.pattern(nodePasswordReg)]),
    expiredPassword: new FormControl('', [Validators.pattern(nodePasswordReg)]),
  })
  public isShowPassword = false
  constructor(
    private api: Api,
    private snackBar: SnackBar,
    private nav: NavController,
    private appService: AppService,
    private nodeService: NodeService,
    private zone: NgZone,
    private loadingController: LoadingController
  ) {}
  mode: 'upload' | 'input' = 'input'
  nodeList
  nodeListSub: Subscription
  backEventSub: Subscription
  step: 1 | 2 | 3 | 4 | 5 = 1 // 2单个 3批量  4结果  5错误列表
  selectedAll = false
  selectedNode = { hostname: '', port: 0, _id: '', name: '' }

  errorMessage = null
  file: null | File = null
  chainInfo: ChainInfo = this.appService.getChainInfo()
  loading = false
  get viewResultListPage() {
    return this.step === 5
  }

  result
  ionViewWillEnter() {
    this.backEventSub = this.appService.backEvent.subscribe((event) => {
      event.detail.register(10, (next) => {
        this.zone.run(() => {
          this.back()
        })
      })
    })
    this.nodeListSub = this.nodeService.nodeListObservable.subscribe((nodeList) => {
      this.nodeList = nodeList.filter((item) => item.status === NODE_LIST_TYPE.INVALID || item.hasAuth === false)
    })
  }
  ionViewWillLeave() {
    if (this.backEventSub) this.backEventSub.unsubscribe()
    if (this.backEventSub) this.nodeListSub.unsubscribe()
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

  isHiddleExipredPassword = false
  async selectNode(node) {
    this.selectedNode = node
    this.step = 2
    const oldNode = await this.nodeService.getDbNode(node.hostname)
    if (oldNode) {
      this.isHiddleExipredPassword = true
    } else {
      this.isHiddleExipredPassword = false
    }
  }
  async selectAll() {
    this.selectedAll = true
    for (let node of this.nodeList) {
      const oldNode = await this.nodeService.getDbNode(node.hostname)
      if (oldNode) {
        this.isHiddleExipredPassword = true
      } else {
        this.isHiddleExipredPassword = false
        break
      }
    }
    this.step = 3
  }
  get canSubmit() {
    if (this.errorMessage) return false
    if (!this.file) return false
    return true
  }
  back() {
    this.isHiddleExipredPassword = false
    if (this.step === 2 || this.step === 3) {
      this.form.patchValue({ nodePassword: '' })
      this.step = 1
    } else if (this.step === 1) {
      this.nav.back()
    } else if (this.step === 5) {
      this.step = 4
    } else if (this.step === 4) {
      this.nav.back()
    }
  }
  async submitSingle() {
    if (this.form.status === 'INVALID') return
    this.loading = true
    const { nodePassword, expiredPassword } = this.form.value
    let _expiredPassword: string | undefined = undefined
    if (expiredPassword) {
      _expiredPassword = expiredPassword
    }
    const systemKey = await cryptoSha256(nodePassword)
    const res = await this.api.verifySystemKey({
      hostname: this.selectedNode.hostname,
      port: this.selectedNode.port,
      gensisBlockSignature: this.chainInfo.gensisBlockSignature,
      data: { systemKey },
    })
    this.loading = false
    if (res.code === 0) {
      if (res.data.success) {
        await this.changePasswordLocal([{ host: this.selectedNode.hostname, _id: this.selectedNode._id, password: nodePassword }], _expiredPassword)
        this.snackBar.success('校验成功')
        await this.nodeService.addNode({ _id: this.selectedNode._id, password: nodePassword })
        this.nodeService.updateNodeList()
        this.nav.back()
      } else {
        this.snackBar.error(res.data.message || '失败成功')
      }
    } else {
      this.snackBar.error(`r_${res.code}`)
    }
  }

  async submit(submitForm = false) {
    // 如果提交的是表单
    const promiseArr = [],
      nodeArr = []
    const successNodeArr = [],
      failNodeArr = []
    let successCount = 0,
      failCount = 0
    let _expiredPassword: string | undefined = undefined
    if (submitForm) {
      // 直接循环一下nodelist生成请求，密码都一样
      if (this.form.status === 'INVALID') return
      this.loading = true
      const { nodePassword, expiredPassword } = this.form.value
      if (expiredPassword) {
        _expiredPassword = expiredPassword
      }
      const systemKey = await cryptoSha256(nodePassword)
      this.nodeList.forEach((node) => {
        promiseArr.push(
          this.api.verifySystemKey({
            hostname: node.hostname,
            port: node.port,
            gensisBlockSignature: this.chainInfo.gensisBlockSignature,
            data: { systemKey },
          })
        )
        nodeArr.push({ host: node.hostname, _id: node._id, password: nodePassword })
      })
      this.loading = false
    } else {
      if (!this.file) return
      // 读取json内容
      try {
        this.loading = true
        const json: any = await new Promise((resolve, reject) => {
          const reader = new FileReader()
          reader.readAsText(this.file)
          reader.onload = function (event) {
            if (typeof event.target.result === 'string') {
              try {
                const res = JSON.parse(event.target.result)
                resolve(res)
              } catch (e) {
                reject('导入失败，文件格式错误！')
              }
            } else {
              reject('导入失败，文件格式错误！')
            }
          }
        })
        console.log(json)
        if (!Array.isArray(json)) return (this.errorMessage = '文件格式不对，未读取到数组')
        // 循环读取json，然后生成请求
        for (const item of json) {
          if (!item.host || !item.password) continue
          const host = item.host.split(':')[0]
          const node = this.nodeList.find((item) => item.hostname === host)
          if (!node) continue
          const systemKey = await cryptoSha256(item.password)
          promiseArr.push(
            this.api.verifySystemKey({
              hostname: node.hostname,
              port: node.port,
              gensisBlockSignature: this.chainInfo.gensisBlockSignature,
              data: { systemKey },
            })
          )
          nodeArr.push({ host: node.hostname, _id: node._id, password: item.password })
        }
        if (nodeArr.length === 0) return (this.errorMessage = '文件中未发现可以校验密码的节点')
      } catch (e) {
        console.error(e)
        this.errorMessage = '文件解析失败'
      } finally {
        this.loading = false
      }
    }
    const resArr = await Promise.all(promiseArr)
    for (let i = 0, l = resArr.length; i < l; i++) {
      if (resArr[i].code === 0 && resArr[i].data.success) {
        // 导入之后要修改服务端的密码
        successNodeArr.push(nodeArr[i])
        successCount++
      } else {
        failCount++
        if (resArr[i].code === 0) {
          failNodeArr.push(resArr[i].data)
        } else {
          failNodeArr.push({ hostname: this.nodeList[i].hostname, port: this.nodeList[i].port, message: `r_${resArr[i].code}` })
        }
      }
    }
    await this.changePasswordLocal(successNodeArr, _expiredPassword)
    await this.nodeService.addNodes(successNodeArr)
    this.snackBar.success(`成功${successCount}个；失败${failCount}个`)
    this.nodeService.updateNodeList()
    this.result = {
      successCount,
      failCount,
      failInfo: failNodeArr,
    }
    this.step = 4
  }
  async changePasswordLocal(nodeArr: any[], expiredPassword?: string) {
    if (nodeArr.length === 0) return
    const params = {}
    const identitySecretListAll = await this.api.getIdentitySecret({
      gensisBlockSignature: this.chainInfo.gensisBlockSignature,
      nodeIds: nodeArr.map((node) => node._id),
    })
    for (let i = 0, l = nodeArr.length; i < l; i++) {
      const node = nodeArr[i]
      const oldNode = await this.nodeService.getDbNode(node.host)
      if (oldNode) {
        const accounts = {}
        const identitySecretList = identitySecretListAll.data[node._id]
        for (const item of identitySecretList) {
          try {
            const key = await mapp2pProtocolHelper.decrypt(oldNode.password, item.key)
            const address = await getAddressFromSecret(key, this.chainInfo.bnid)
            // console.log(key,oldNode.password,"invail")
            if (address !== item.address) continue // 地址不一样，说明解密出来的不是私钥
            accounts[address] = {
              key: await mapp2pProtocolHelper.encrypt(node.password, key),
            }
            if (item.secondKey) {
              const secondKey = await mapp2pProtocolHelper.decrypt(oldNode.password, item.secondKey)
              accounts[address].secondKey = await mapp2pProtocolHelper.encrypt(node.password, secondKey)
            }
          } catch (e) {
            console.error(e)
          }
        }
        params[node._id] = {
          oldPassword: await cryptoSha256(oldNode.password),
          newPassword: await cryptoSha256(node.password),
          newEncryptedPassword: await mapp2pProtocolHelper.encrypt(oldNode.password, node.password),
          accounts,
        }
      } else {
        const accounts = {}
        const identitySecretList = identitySecretListAll.data[node._id]
        for (const item of identitySecretList) {
          const key = await mapp2pProtocolHelper.decrypt(expiredPassword, item.key)
          const address = await getAddressFromSecret(key, this.chainInfo.bnid)
          if (address !== item.address) {
            this.loading = false
            this.snackBar.error(`${item.address} 的私钥解析错误, 可能由于失效前的密码不正确，请重新输入或重新关联身份`)
            throw new Error(`${item.address} 的私钥解析错误`)
          }
          accounts[address] = {
            key: await mapp2pProtocolHelper.encrypt(node.password, key),
          }
          if (item.secondKey) {
            const secondKey = await mapp2pProtocolHelper.decrypt(node.password, item.secondKey)
            accounts[address].secondKey = await mapp2pProtocolHelper.encrypt(node.password, secondKey)
          }
        }
        params[node._id] = {
          oldPassword: '',
          newPassword: await cryptoSha256(node.password),
          newEncryptedPassword: '',
          accounts,
        }
      }
    }

    if (Object.keys(params).length === 0) {
      return
    }
    const res = await this.api.batchNodeChangePassword({ data: params, gensisBlockSignature: this.chainInfo.gensisBlockSignature, onlyLocal: true })
    if (res.code === 0) {
      console.log('修改上帝之眼密码成功')
    } else {
      this.snackBar.error(`r_${res.code}`)
    }
  }
  showFail() {
    if (this.result.failCount > 0) this.step = 5
  }
}
