import { Component, NgZone, ViewChild } from '@angular/core'
import { Api } from '@app/app.api'
import { AppService } from '@app/app.service'
import { SnackBar } from '@helpers/snackbar'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { LoadingController, ViewWillEnter, ViewWillLeave, NavController } from '@ionic/angular'
import { NodeDetail, NodeService } from '@pages/_node/node.service'
import { Subscription } from 'rxjs'
import { NODE_LIST_TYPE } from '@helpers/constants'
import { Confirm } from '@helpers/confirm'
import { cryptoSha256, getAddressFromSecret } from '@helpers/utils'
import { enterLeaveAnimation, stepAnimation } from '@helpers/animations'
import './node-identity-associate.scss'
import { mapp2pProtocolHelper } from '@helpers/mapp2p-protocol'
import { DB } from '@helpers/db'
import { ActivatedRoute } from '@angular/router'

@Component({
  selector: 'node-identity-associate',
  templateUrl: 'node-identity-associate.html',
  animations:[enterLeaveAnimation, stepAnimation]
})
export class NodeIdentityAssociate implements ViewWillEnter, ViewWillLeave {
  @ViewChild('selectionIdentityList') selectionIdentityList
  @ViewChild('selectionNodeList') selectionNodeList
  chainInfo = this.appService.getChainInfo()
  userInfo = this.appService.getUserInfo()
  nodeList
  identityList
  step: 1 | 2 | 3 = 1 // 1： 选择身份； 2：选择节点； 3：请求结果
  selectedNodeList: NodeDetail[]
  selectedIdentityList: any[]
  result/* = {
    successCount: 1,
    failCount: 1,
    succInfo: [], //多半沒有,暫時無視
    failInfo: [{
      code: 'BFT_MOB_BUS_MODULES_SYSTEM_1841',
      hostname: '192.168.110.126',
      message: 'errorCode: 1841',
      uuid: '00:50:56:ab:5e:90_156_blockChain-systemInfo_1597228461336',
    }],
  }*/
  nodeListSub: Subscription
  backEventSub: Subscription
  isFromNode = false // 从哪个页面跳转过来的，选择身份和节点的顺序不一样
  get stepForAnimate() {
    if (this.isFromNode) {
      if (this.step === 2) {
        return 1
      } else if (this.step === 1) {
        return 2
      }
    } else {
      return this.step
    }
  }
  constructor(
    private api: Api,
    private nav: NavController,
    private appService: AppService,
    private snackBar: SnackBar,
    private nodeService: NodeService,
    private confirm: Confirm,
    private route: ActivatedRoute,
    private db: DB,
    private zone: NgZone,
    private loadingController: LoadingController
  ) {
  }
  loading = false
  async ionViewWillEnter() {
    this.backEventSub = this.appService.backEvent.subscribe(event => {
      event.detail.register(10, next => {
        this.zone.run(() => {
          this.back()
        })
      })
    })
    const from = this.route.snapshot.paramMap.get('from')
    this.isFromNode = from === 'node'
    if (this.isFromNode) this.step = 2
    this.nodeListSub = this.nodeService.nodeListObservable.subscribe(nodeList => {
      this.nodeList = nodeList.filter(item => item.hasAuth === true)
    })
    this.loading = true
    const res = await this.api.getNodeIdentityList({ gensisBlockSignature: this.chainInfo.gensisBlockSignature })
    this.identityList = res.data.filter(item => !item.nodeId && item.creator === this.userInfo.uid)
    this.loading = false
  }
  ionViewWillLeave() {
    if (this.backEventSub) this.backEventSub.unsubscribe()
    if (this.nodeListSub) this.nodeListSub.unsubscribe()
  }
  get selectIdentityAll() {
    try {
      if (this.selectionIdentityList.selectedOptions.selected.length === this.identityList.length && this.identityList.length !== 0) {
        return 'checked'
      }
    } catch (e) {
      return 'unchecked'
    }
    return 'unchecked'
  }
  get selectNodeAll() {
    try {
      if (this.selectionNodeList.selectedOptions.selected.length === this.nodeList.length && this.nodeList.length !== 0) {
        return 'checked'
      }
    } catch (e) {
      return 'unchecked'
    }
    return 'unchecked'
  }

  setSelectIdentityAll() {
    if (this.selectionIdentityList.selectedOptions.selected.length === this.identityList.length) {
      this.selectionIdentityList.deselectAll()
    } else {
      this.selectionIdentityList.selectAll()
    }
  }
  setSelectNodeAll() {
    if (this.selectionNodeList.selectedOptions.selected.length === this.nodeList.length) {
      this.selectionNodeList.deselectAll()
    } else {
      this.selectionNodeList.selectAll()
    }
  }
  confirmSelectIdentity() {
    if (this.isFromNode) {
      this.submit()
    } else {
      this.step = 2
    }
  }
  confirmSelectNode() {
    if (this.isFromNode) {
      this.step = 1
    } else {
      this.submit()
    }
  }
  async doAssociate() {
    this.loading = true
    const { password } = await this.db.users.getUser(this.userInfo.uid)
    const params = {
      gensisBlockSignature: this.chainInfo.gensisBlockSignature,
      datas: {}
    }
    // 这里要平均分配，简单来，身份一个一个分，分完为止 = =
    for (let i = 0, l = this.selectedIdentityList.length, j = 0; i< l; i++, j++) {
      if (j > this.selectedNodeList.length - 1) {
        j = j - this.selectedNodeList.length
      }
      // 用用户密码解密，然后用节点密码加密
      const node = this.selectedNodeList[j]
      const identity = this.selectedIdentityList[i]
      const { password: nodePassword } = await this.db.nodes.getNodeById(node._id)
      const secret = await mapp2pProtocolHelper.decrypt(password, identity.encryptedSecret)
      const address = await getAddressFromSecret(secret, this.chainInfo.bnid)
      // todo: 如果用户密码对不上怎么办?（address 不一样）
      if (identity.address !== address) {
        continue
      }
      if (!params.datas[node._id]) {
        params.datas[node._id] = {}
      }
      params.datas[node._id][address] = { key: await mapp2pProtocolHelper.encrypt(nodePassword, secret) }
      if (identity.encryptedSecondSecret) {
        const secondSecret = await mapp2pProtocolHelper.decrypt(password, identity.encryptedSecondSecret)
        params.datas[node._id][address].secondSecret = await mapp2pProtocolHelper.encrypt(nodePassword, secondSecret)
      }
    }
    const res = await this.api.associateIdentity(params)
    this.loading = false
    if (res.code === 0) {
      this.snackBar.success('关联成功')
      this.nav.back()
    } else {
      this.snackBar.error(`r_${res.code}`)
    }
  }
  async submit() {
    await this.confirm.open({
      type:'regular',
      btn2:'确定',
      content:'批量关联身份时，会按顺序逐个分配，所以有存在有节点少分配1个的情况'
    }).afterClosed().toPromise()
    
    this.selectedIdentityList = this.selectionIdentityList.selectedOptions.selected.map(item => item.value)
    this.selectedNodeList = this.selectionNodeList.selectedOptions.selected.map(item => item.value)
    if (this.selectedIdentityList < this.selectedNodeList) {
      const sub = this.confirm.open({
        type: 'regular',
        btn1: '取消',
        btn2: '确定',
        title: '关联节点',
        content: '节点个数太多，存在节点无法匹配到身份，确定要关联？',
      }).afterClosed().subscribe(res => {
        sub.unsubscribe()
        if (res) {
          this.doAssociate()
        }
      })
    } else {
      this.doAssociate()
    }
  }
  back() {
    if (this.step === 2) {
      if (this.isFromNode) {
        this.nav.back()
      } else {
        this.step = 1
      }
    } else {
      if (this.isFromNode) {
        this.step = 2
      } else {
        this.nav.back()
      }
    }
  }
}
