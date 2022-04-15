import { Component, NgZone, ViewChild } from '@angular/core'
import './node-change-password.scss'
import { FormControl, FormGroup, FormGroupDirective, Validators } from '@angular/forms'
import { cryptoSha256, getAddressFromSecret, nodePasswordReg } from '@helpers/utils'
import { Api } from '@app/app.api'
import { ActivatedRoute } from '@angular/router'
import { AppService } from '@app/app.service'
import { SnackBar } from '@helpers/snackbar'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { LoadingController, ViewWillEnter, ViewWillLeave, NavController } from '@ionic/angular'
import { NodeService } from '@pages/_node/node.service'
import { mapp2pProtocolHelper } from '@helpers/mapp2p-protocol'
import { Subscription } from 'rxjs'
import { enterLeaveAnimation } from '@helpers/animations'

@Component({
  selector: 'node-change-password',
  templateUrl: 'node-change-password.html',
  animations: [enterLeaveAnimation],
})
export class NodeChangePassword implements ViewWillEnter, ViewWillLeave {
  @ViewChild(FormGroupDirective) formDirective

  @ViewChild('selectionList') selectionList
  isShowPasswordOld = false
  isShowPasswordConfirm = false
  isShowPassword = false

  public form = new FormGroup({
    oldPassword: new FormControl(
      '',
      [Validators.required, Validators.pattern(nodePasswordReg)],
      [
        (control) => {
          this.form.controls['newPassword'].updateValueAndValidity()
          return Promise.resolve(null)
        },
      ]
    ),
    newPassword: new FormControl(
      '',
      [Validators.required, Validators.pattern(nodePasswordReg)],
      [
        (control) => {
          this.form.controls['newPassword2'].updateValueAndValidity()
          if (this.form.controls['oldPassword'] && this.form.controls['oldPassword'].value === control.value) {
            return Promise.resolve({ same: true })
          }
          return Promise.resolve(null)
        },
      ]
    ),
    newPassword2: new FormControl('', [Validators.required, Validators.pattern(nodePasswordReg)], (control) => {
      if (control.value !== this.form.controls['newPassword'].value) {
        return Promise.resolve({ same: true })
      }
      return Promise.resolve(null)
    }),
  })
  id: string
  isBatch: boolean = false
  nodeList
  selectedList: any[]
  result
  step: 1 | 2 | 3 | 4 = 1 // 1： 选择； 2：填表； 3：请求结果
  nodeListSub: Subscription
  backEventSub: Subscription
  userInfo = this.appService.getUserInfo()
  chainInfo = this.appService.getChainInfo()
  loading = false
  constructor(
    private api: Api,
    private nav: NavController,
    private appService: AppService,
    private snackBar: SnackBar,
    private route: ActivatedRoute,
    private nodeService: NodeService,
    private zone: NgZone,
    private loadingController: LoadingController
  ) {
    this.id = this.route.snapshot.paramMap.get('id')
    if (this.id === 'null') {
      this.isBatch = true
    } else {
      this.step = 2
      this.selectedList = [this.id]
    }
  }
  get viewResultListPage() {
    return this.step === 4
  }
  async ionViewWillEnter() {
    this.backEventSub = this.appService.backEvent.subscribe((event) => {
      event.detail.register(10, (next) => {
        this.zone.run(() => {
          this.back()
        })
      })
    })
    this.nodeListSub = this.nodeService.nodeListObservable.subscribe((nodeList) => {
      // if (this.id) {
      //   const node = nodeList.find(x => x._id === this.id)
      //   if (node) {
      //     this.selectedList = [node.hostname]
      //   }
      // }
      this.nodeList = nodeList.filter((item) => item.hasAuth === true)
    })
  }
  ionViewWillLeave() {
    if (this.backEventSub) this.backEventSub.unsubscribe()
    if (this.nodeListSub) this.nodeListSub.unsubscribe()
  }
  get selectAll() {
    try {
      if (this.selectionList.selectedOptions.selected.length === this.nodeList.length && this.nodeList.length !== 0) {
        return 'checked'
      }
    } catch (e) {
      return 'unchecked'
    }
    return 'unchecked'
  }

  setSelectAll() {
    if (this.selectionList.selectedOptions.selected.length === this.nodeList.length) {
      this.selectionList.deselectAll()
    } else {
      this.selectionList.selectAll()
    }
  }

  async confirmSelect() {
    this.loading = true
    this.selectedList = this.selectionList.selectedOptions.selected.map((item) => item.value)
    this.step = 2
    this.loading = false
  }

  async submit() {
    if (this.form.status === 'INVALID') return
    this.loading = true
    const value = this.form.value
    const params = {}
    const passwordErrorList = []

    const identitySecretListAll = await this.api.getIdentitySecret({
      gensisBlockSignature: this.chainInfo.gensisBlockSignature,
      nodeIds: this.selectedList.map((node) => node._id),
    })
    for (const item of this.selectedList) {
      const _id = item._id
      const identitySecretList = identitySecretListAll.data[_id]
      // if (!identitySecretList.data || identitySecretList.data.length === 0) continue
      const dbNode = await this.nodeService.getDbNode(item.hostname)
      if (!dbNode || !dbNode.password) {
        params[_id] = {
          oldPassword: await cryptoSha256(value.oldPassword),
          newPassword: await cryptoSha256(value.newPassword),
          newEncryptedPassword: await mapp2pProtocolHelper.encrypt(value.oldPassword, value.newPassword),
          accounts: {},
        }
        continue
      }
      const password = dbNode.password
      if (password !== value.oldPassword) {
        passwordErrorList.push({ hostname: _id, message: '密码错误' })
        continue
      }
      const accounts: { [address: string]: { key: string; secondKey?: string } } = {}
      for (const item2 of identitySecretList) {
        const secret = await mapp2pProtocolHelper.decrypt(value.oldPassword, item2.key)
        // console.log(secret,value.oldPassword,'change')
        const address = await getAddressFromSecret(secret, this.chainInfo.bnid)
        if (address !== item2.address) {
          this.loading = false
          this.snackBar.error('私钥解析错误')
          return
          // continue // 地址不一样，说明解密出来的不是私钥
        }
        accounts[item2.address] = {
          key: await mapp2pProtocolHelper.encrypt(value.newPassword, secret),
        }
        if (item2.secondKey) {
          const secondSecret = await mapp2pProtocolHelper.decrypt(value.oldPassword, item2.secondKey)
          accounts[item2.address].secondKey = await mapp2pProtocolHelper.encrypt(value.newPassword, secondSecret)
        }
      }
      params[_id] = {
        oldPassword: await cryptoSha256(value.oldPassword),
        newPassword: await cryptoSha256(value.newPassword),
        newEncryptedPassword: await mapp2pProtocolHelper.encrypt(value.oldPassword, value.newPassword),
        accounts,
      }
    }
    this.loading = false
    if (Object.keys(params).length === 0) {
      if (this.id) {
        this.snackBar.error('旧密码错误')
      } else {
        this.snackBar.error('全部节点旧密码错误')
      }
      return
    }
    this.loading = true
    const res = await this.api.batchNodeChangePassword({ data: params, gensisBlockSignature: this.chainInfo.gensisBlockSignature })
    this.loading = false
    if (res.code === 0) {
      res.data.failCount += passwordErrorList.length
      res.data.failInfo.push(...passwordErrorList)
      this.result = res.data
      this.step = 3
      for (const item of res.data.successInfo) {
        await this.nodeService.addNode({ _id: item.nodeId, password: value.newPassword })
      }
    } else {
      this.snackBar.error(`r_${res.code}`)
    }
  }
  showFail() {
    if (this.result.failCount > 0) this.step = 4
  }
  back() {
    if (this.step === 4) {
      this.step = 3
    } else if (this.step === 2) {
      if (this.isBatch) {
        this.step = 1
      } else {
        this.nav.back()
      }
    } else {
      this.nav.back()
    }
  }
}
