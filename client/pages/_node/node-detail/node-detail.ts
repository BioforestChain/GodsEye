import { Component, ViewChild, TemplateRef } from '@angular/core'
import './node-detail.scss'
import { ViewWillEnter, LoadingController, ViewWillLeave, NavController } from '@ionic/angular'
import { Api } from '@app/app.api'
import { ActivatedRoute } from '@angular/router'
import { SnackBar } from '@helpers/snackbar'
import { AppService } from '@app/app.service'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { Confirm } from '@helpers/confirm'
import { NodeService, NodeDetail as NodeDetailInfo } from '@pages/_node/node.service'
import { NodeUpdateHelper, NodeUpdateInfo } from '../node-update-helper'
import { cryptoSha256, GetMinMaxScope, hostReg } from '@helpers/utils'
import { MatDialog } from '@angular/material/dialog'
import { FormGroup, FormControl, Validators } from '@angular/forms'
import { AnimationFrameScheduler } from 'rxjs/internal/scheduler/AnimationFrameScheduler'
interface LocalNodeInfo extends NodeUpdateInfo {}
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
  @ViewChild('dialogModifyNodeProps') dialogModifyNodeProps: TemplateRef<any>
  
  getMinMaxScope = GetMinMaxScope;
  chainInfo = this.appService.getChainInfo()
  userInfo = this.appService.getUserInfo()
  updatePorts = this.appService.getPortConfig()
  id: string
  node: LocalNodeInfo
  nodeListSub
  form = new FormGroup({
    name: new FormControl('', [Validators.maxLength(16), Validators.minLength(2)]),
    host: new FormControl('', [Validators.required, Validators.pattern(hostReg)]),
  })
  dialogRef
  loading = false
  async setNodeProps() {
    if (this.form.status !== 'VALID') {
      return
    }
    this.loading = true
    const params: { name?: string, host?: string } = {}
    const { name, host } = this.form.value
    if (name === this.node.name && host === `${this.node.hostname}:${this.node.port}`) {
      this.loading = false
      this.snackBar.success('修改成功')
      this.closeDialog()
      return
    }
    if (name !== this.node.name) {
      params.name = name
    }
    if (host !== `${this.node.hostname}:${this.node.port}`) {
      params.host = host
    }
    const res = await this.api.setNodeProps({ id: this.node._id, ...params })
    this.loading = false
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
    this.dialogRef = this.dialog.open(this.dialogModifyNodeProps, { data: this.node, panelClass: 'dialog-modify-node-props' })
  }
  async ionViewWillEnter() {
    this.id = this.route.snapshot.paramMap.get('id')
    this.nodeListSub = this.nodeService.nodeListObservable.subscribe((nodeList) => {
      const x = nodeList.find((item) => item._id === this.id)
      this.node = { ...x, progress: 0, upgradeStatus: 'unstarted' }
      this.form.setValue({ name: this.node.name || '', host: `${this.node.hostname}:${this.node.port}` })
    })
  }

  async upgradeNode() {
    this.loading = true
    if(!this.updatePorts[this.node._id]){
      await this.nodeService.setUpdatePortForNode(this.node._id)
    }
    const updateServicePort = this.appService.getPortConfig()[this.node._id]
    if( !updateServicePort ) {
      this.loading = false
      this.snackBar.error('获取节点升级服务失败')
      return
    }
    const { channel, updating } = await this.nodeUpdateHelper.checkStatus(this.node, updateServicePort)
    if (!channel) {
      this.loading = false
      this.snackBar.error('连接节点升级服务失败')
      return
    }
    const info = await this.nodeUpdateHelper.checkForUpdate(channel, this.node)
    console.log(info)
    if (info && !updating) {
      this.node.channel = channel
    }
    await this.nodeUpdateHelper.update(this.node)
    this.loading = false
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
        content: '确定更新节点？',
      })
      .afterClosed()
      .subscribe((res) => {
        sub.unsubscribe()
        if (res) this.upgradeNode()
      })
  }
  ionViewWillLeave() {
    if (this.node && this.node.channel) {
      this.nodeUpdateHelper.close(this.node.channel)
    }
    if (this.nodeListSub) this.nodeListSub.unsubscribe()
    this.closeDialog()
  }

  
  async deleteNode() {
    this.loading = true
    const res = await this.api.batchDeleteNode({
      nodeIds: [this.node._id],
      gensisBlockSignature: this.chainInfo.gensisBlockSignature,
    })
    this.loading = false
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
        content: '确定删除节点？',
      })
      .afterClosed()
      .subscribe((res) => {
        sub.unsubscribe()
        if (res) this.deleteNode()
      })
  }

  
  async doShutdownNode() {
    this.loading = true
    const { password } = await this.nodeService.getDbNodeById(this.id)
    const res = await this.api.batchNodeClose({
      data: { [this.node.hostname]: await cryptoSha256(password) },
      gensisBlockSignature: this.chainInfo.gensisBlockSignature,
    })
    this.loading = false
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
          content: '当前节点密码丢失，请前往校验密码后再关闭节点',
        })
        .afterClosed()
        .subscribe((x) => {
          d.unsubscribe()
        })
    } else {
      const sub = this.confirm
        .open({
          type: 'regular',
          btn1: '取消',
          btn2: '确定',
          title: '关闭节点',
          content: '确定关闭节点？',
        })
        .afterClosed()
        .subscribe((res) => {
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
              .subscribe((res) => {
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
          content: '当前节点密码丢失，请前往校验密码后再修改密码',
        })
        .afterClosed()
        .subscribe((x) => {
          d.unsubscribe()
        })
    } else {
      this.nav.navigateForward(['node', 'change-password', this.node._id])
    }
  }
  handleConfigDisk() {
    this.nav.navigateForward(['node', 'node-config-disk', this.node._id])
  }
}
