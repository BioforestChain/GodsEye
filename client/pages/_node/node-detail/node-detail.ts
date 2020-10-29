import { Component, ViewChild, TemplateRef } from '@angular/core'
import './node-detail.scss'
import { ViewWillEnter, LoadingController, ViewWillLeave, NavController } from '@ionic/angular'
import { Api } from '@app/app.api'
import { ActivatedRoute } from '@angular/router'
import { SnackBar } from '@helpers/snackbar'
import { AppService } from '@app/app.service'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { Confirm } from '@helpers/confirm'
import { NodeService } from '@pages/_node/node.service'
import { NodeUpdateHelper } from '../node-update-helper'
import { cryptoSha256 } from '@helpers/utils'
import { MatDialog } from '@angular/material/dialog'
import { FormGroup, FormControl, Validators } from '@angular/forms'
@Component({
  selector: 'node-detail',
  templateUrl: 'node-detail.html',
})
export class NodeDetail implements ViewWillEnter, ViewWillLeave {
  constructor(
    private api: Api,
    private route: ActivatedRoute,
    private nav: NavController,
    private snackBar: SnackBar,
    private confirm: Confirm,
    private appService: AppService,
    private nodeService: NodeService,
    private nodeUpdateHelper: NodeUpdateHelper,
    private dialog: MatDialog,
    private loadingController: LoadingController
  ) {}
  @ViewChild('dialogModifyNodeName') dialogModifyNodeName: TemplateRef<any>

  chainInfo = this.appService.getChainInfo()
  userInfo = this.appService.getUserInfo()
  host: string
  node
  noBindIdentityList = []
  addressList: { address: string; username: string }[] = []
  nodeListSub
  form = new FormGroup({
    name: new FormControl('', [Validators.required, Validators.maxLength(16), Validators.minLength(2)]),
  })
  dialogRef
  @asyncLoadingGenerator()
  async doSetNodeName() {
    if (this.form.status !== 'VALID') {
      return
    }
    const { name } = this.form.value
    if (name === this.node.name) {
      this.snackBar.success('修改成功')
      this.closeDialog()
      return
    }

    const res = await this.api.setNodeName({
      name,
      hostname: this.host,
      gensisBlockSignature: this.chainInfo.gensisBlockSignature,
    })
    if (res.code === 0) {
      this.snackBar.success('修改成功')
      await this.nodeService.updateNodeList()
      this.closeDialog()
    } else {
      this.snackBar.error(`r_${res.code}`)
    }
  }
  closeDialog() {
    if (this.dialogRef) {
      this.dialogRef.close()
    }
  }
  get delayStatus() {
    const d = this.node.delay
    if (d < 500) return 'low'
    else if (d >= 500 && d < 3000) return 'medium'
    if (d > 300) return 'high'
    return 'low'
  }
  get isMyNode() {
    if (!this.node || !this.userInfo) {
      return false
    }
    if (this.appService.userIsSuperAdmin) {
      return true
    }
    const { creator } = this.node
    const { uid } = this.userInfo
    return uid === creator
  }
  get hasAuth() {
    return this.node && this.node.hasAuth === true
  }
  modifyNodeName() {
    this.dialogRef = this.dialog.open(this.dialogModifyNodeName, { data: this.node })
  }
  async ionViewWillEnter() {
    this.host = this.route.snapshot.paramMap.get('host')
    this.nodeListSub = this.nodeService.nodeListObservable.subscribe(async nodeList => {
      this.node = nodeList.find(item => item.hostname === this.host)
      this.form.setValue({ name: this.node.name || '' })
      if (this.node && this.node.addressList) {
        this.addressList = this.node.addressList.map(item => item.address)
        this.getNodeIdentity()
      }
    })
  }
  @asyncLoadingGenerator()
  async upgradeNode() {
    const { channel, updating } = await this.nodeUpdateHelper.checkStatus(this.node)
    if (!channel) {
      this.snackBar.error('更新失败')
      return
    }
    const info = await this.nodeUpdateHelper.checkForUpdate(channel, this.node)
    console.log(info)
    if (info && !updating) {
      this.node.channel = channel
    }
    await this.nodeUpdateHelper.update(this.node)
    this.snackBar.success('已提交更新请求')
  }

  handleUpgradeNode() {
    if (!this.node.hasUpdate) {
      this.snackBar.success('已是最新版本')
      return
    }
    const sub = this.confirm
      .open({
        type: 'regular',
        btn1: '取消',
        btn2: '确定',
        title: '更新节点',
        content: '确定更新节点',
      })
      .afterClosed()
      .subscribe(res => {
        sub.unsubscribe()
        if (res) this.upgradeNode()
      })
  }
  ionViewWillLeave() {
    if (this.node && this.node.channel) {
      this.nodeUpdateHelper.close(this.node.channel)
    }
    if (this.nodeListSub) this.nodeListSub.unsubscribe()
  }
  // @asyncLoadingGenerator()
  async getNodeIdentity() {
    const res = await this.api.getNodeIdentity({ hostname: this.host, gensisBlockSignature: this.chainInfo.gensisBlockSignature })
    if (res.code === 0) {
      this.noBindIdentityList = []
      res.data.forEach(item => {
        if (!this.addressList.includes(item.address)) this.noBindIdentityList.push(item)
      })
    }
  }

  @asyncLoadingGenerator()
  async deleteNode() {
    const res = await this.api.batchDeleteNode({
      hostnames: [this.host],
      gensisBlockSignature: this.chainInfo.gensisBlockSignature,
    })
    if (res.code === 0) {
      this.snackBar.success('删除成功')
      this.nodeService.updateNodeList()
      this.nav.back()
    } else {
      this.snackBar.error(`r_${res.code}`)
    }
  }
  handleDeleteNode() {
    const sub = this.confirm
      .open({
        type: 'regular',
        btn1: '取消',
        btn2: '确定',
        title: '删除节点',
        content: '确定删除节点',
      })
      .afterClosed()
      .subscribe(res => {
        sub.unsubscribe()
        if (res) this.deleteNode()
      })
  }

  @asyncLoadingGenerator()
  async doShutdownNode() {
    const { password } = await this.nodeService.getDbNode(this.host)
    const res = await this.api.batchNodeClose({
      data: { [this.host]: await cryptoSha256(password) },
      gensisBlockSignature: this.chainInfo.gensisBlockSignature,
    })
    if (res.code === 0) {
      if (res.data.successCount === 1) {
        this.snackBar.success('关闭成功')
        this.nodeService.updateNodeList()
        this.nav.back()
      } else {
        try {
          this.snackBar.error(res.data.failInfo[0].message)
        } catch (e) {
          this.snackBar.error(`节点关闭失败`)
        }
      }
    }
  }
  handleShutdownNode() {
    if (!this.hasAuth) {
      const d = this.confirm
        .open({
          type: 'regular',
          btn2: '确定',
          showClose: true,
          content: '当前节点密码丢失，请前往验证密码后再添加',
        })
        .afterClosed()
        .subscribe(x => {
          d.unsubscribe()
        })
    } else {
      const sub = this.confirm
        .open({
          type: 'regular',
          btn1: '取消',
          btn2: '确定',
          title: '关闭节点',
          content: '确定关闭节点',
        })
        .afterClosed()
        .subscribe(res => {
          sub.unsubscribe()
          if (res) {
            const sub2 = this.confirm
              .open({
                type: 'regular',
                btn1: '取消',
                btn2: '确定',
                title: '关闭节点',
                content: '请注意关闭之后无法通过上帝之眼再次启动节点',
              })
              .afterClosed()
              .subscribe(res => {
                sub2.unsubscribe()
                if (res) this.doShutdownNode()
              })
          }
        })
    }
  }
  toChangePassword() {
    if (this.isMyNode && !this.hasAuth) {
      const d = this.confirm
        .open({
          type: 'regular',
          btn2: '确定',
          showClose: true,
          content: '当前节点密码丢失，请前往验证密码后再添加',
        })
        .afterClosed()
        .subscribe(x => {
          d.unsubscribe()
        })
    } else {
      this.nav.navigateForward(['node', 'change-password', this.node.hostname])
    }
  }
  handleConfigDisk() {
    this.nav.navigateForward(['node', 'node-config-disk', this.node.hostname])
  }
}
