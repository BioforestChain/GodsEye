import { Component, ViewChild, ViewChildren } from '@angular/core'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { Api } from '@app/app.api'
import { SnackBar } from '@helpers/snackbar'
import { AppService } from '@app/app.service'
import { LoadingController, NavController } from '@ionic/angular'
import { NodeService } from '@pages/_node/node.service'
import { Confirm } from '@helpers/confirm'

@Component({
  selector: 'node-list-version',
  templateUrl: 'node-list-version.html',
})
export class NodeListVersion {
  packageTypes = ['unknown', 'PC节点', '移动节点']
  useTypes = ['', '节点程序', '升级程序']
  versionTypes = ['unknown', '正式版', '尝鲜版', '部署版']
  osDisplay = { win32: 'Windows', linux: 'Linux' }
  versionList = []
  @ViewChildren('slides') slides
  @ViewChild('fixedView') fixedView
  slidesActiveAny(i) {
    this.slides.forEach((item, index) => {
      if (i === index) return
      item.slideTo(0)
    })
  }
  constructor(
    private api: Api,
    private snackBar: SnackBar,
    private appService: AppService,
    private nav: NavController,
    private confirm: Confirm,
    private nodeService: NodeService,
    private loadingController: LoadingController
  ) {}
  loading = false
  async reload() {
    this.loading = true
    this.versionList = await this.nodeService.updateVersionList(true);
    this.loading = false
  }
  goVersionDetail(v) {
    this.nav.navigateForward(['node', 'node-version-detail', 'view', v.version, v.os, v.use])
  }
  
  async deleteVersion(v) {
    this.confirm
      .open({
        type: 'regular',
        title: '删除链版本',
        content: '确定删除该链版本吗？',
        btn1: '取消',
        btn2: '确定',
      })
      .afterClosed()
      .subscribe(async x => {
        if (x) {
          this.loading = true
          const res = await this.api.deleteVersion({ id: v.id })
          this.loading = false
          if (res.code === 0) {
            this.snackBar.success(`删除成功`)
            this.reload()
          } else {
            this.snackBar.error(`r_${res.code}`)
          }
        }
      })
  }
}
