import { AfterViewInit, Component, OnDestroy, OnInit, ViewChild } from '@angular/core'
import './node-config-disk.scss'
import { ViewWillEnter, ViewWillLeave, NavController, LoadingController } from '@ionic/angular'
import { debounceTime, last, takeLast } from 'rxjs/operators'
import { Subscription } from 'rxjs'
import { AppService } from '@app/app.service'
import { Api } from '@app/app.api'
import { clickEvent, NODE_LIST_TYPE } from '@helpers/constants'
import { NodeService, NodeDetail } from '@pages/_node/node.service'
import { Router, ActivatedRoute } from '@angular/router'
import { AbstractControl, FormControl, Validators, FormGroup, FormGroupDirective } from '@angular/forms'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { SnackBar } from '@helpers/snackbar'

@Component({
  selector: 'node-config-disk',
  templateUrl: 'node-config-disk.html',
})
export class NodeConfigDisk implements ViewWillEnter, ViewWillLeave {
  diskPaths: { name: string; ctrl: AbstractControl; removing: boolean; index: number }[] = []
  diskPrefix = 'diskKey'
  diskIndex = 0
  form = new FormGroup({})
  nodeListSub
  node: NodeDetail
  chainInfo = this.appService.getChainInfo()
  @ViewChild('scroller') scroller
  @ViewChild(FormGroupDirective) formDirective
  constructor(
    private api: Api,
    private appService: AppService,
    private route: ActivatedRoute,
    private nav: NavController,
    private snackBar: SnackBar,
    private nodeService: NodeService,
    private loadingController: LoadingController
  ) {}
  get canSubmit() {
    return this.form.status === 'VALID'
  }
  addDiskPath(value?: string) {
    const c = new FormControl('', [Validators.required])
    this.diskIndex++
    const index = this.diskIndex
    const name = `${this.diskPrefix}_${index}`
    const item = { name, ctrl: c, removing: false, index }
    this.diskPaths.splice(0, 0, item)
    if (value) {
      c.setValue(value)
    }
    this.form.addControl(name, c)
    if (!value) {
      setTimeout(() => (this.scroller.nativeElement as HTMLDivElement).scrollIntoView({ block: 'end', behavior: 'smooth' }), 10)
    }
  }

  deleteDiskPath(name: string) {
    const idx = this.diskPaths.findIndex(x => x.name === name)
    if (idx >= 0) {
      this.diskPaths.splice(idx, 1)
      this.form.removeControl(name)
    }
  }
  setRemoving(s, event) {
    s.removing = true
    event.stopPropagation()
    this.diskPaths.forEach(item => {
      if (s !== item) item.removing = false
    })
  }
  @asyncLoadingGenerator()
  async handleSubmit() {
    const clearPath = Object.keys(this.form.value).map(k => this.form.value[k])
    const res = await this.api.setSystemConfig({
      hostname: this.node.hostname,
      gensisBlockSignature: this.chainInfo.gensisBlockSignature,
      port: this.node.port,
      data: {
        verifyKey: '',
        verifyType: '001',
        config: {
          diskMonitorConfig: {
            clearPath,
          },
        },
      },
    })
    if (res.code === 0) {
      this.snackBar.success('设置成功')
      // this.reloadConfig(this.node)
      setTimeout(() => this.nav.back(), 50)
    } else {
      this.snackBar.error(`r_${res.code}`)
    }
  }
  ngOnInit() {}
  ionViewWillEnter() {
    // window.addEventListener(clickEvent, this.resetRemoving)
    const id = this.route.snapshot.paramMap.get('id')
    this.nodeListSub = this.nodeService.nodeListObservable.subscribe(nodeList => {
      const node = nodeList.find(item => item._id === id)
      if (node) {
        this.node = node
        this.reloadConfig(node)
      }
    })
  }
  resetRemoving = () => {
    this.diskPaths.forEach(s => s.removing = false)
  }
  @asyncLoadingGenerator()
  async reloadConfig(node) {
    const res = await this.api.getSystemConfigInfoDetail({
      hostname: node.hostname,
      port: node.port,
      gensisBlockSignature: node.gensisBlockSignature,
      data: {
        verifyType: '001',
        verifyKey: '',
      },
    })
    const { diskMonitorConfig } = res.data.data
    const { clearPath } = diskMonitorConfig
    this.diskPaths = []
    for (const k in this.form.controls) {
      this.form.removeControl(k)
    }
    this.form.updateValueAndValidity()
    for (const p of clearPath) {
      this.addDiskPath(p)
    }
  }
  ionViewWillLeave() {
    if (this.nodeListSub) this.nodeListSub.unsubscribe()
    // window.removeEventListener(clickEvent, this.resetRemoving)
  }
}
