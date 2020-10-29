import { Component, Input, OnDestroy, OnInit, ViewChild } from '@angular/core'
import { ModalController, NavController, LoadingController } from '@ionic/angular'
import { NodeConfigService } from '../node-config.service'
import { AbstractControl, FormControl, FormGroup, FormGroupDirective, Validators } from '@angular/forms'
import { ipPortReg, ipReg } from '@helpers/utils'
import { Api } from '@app/app.api'
import { SnackBar } from '@helpers/snackbar'
import { AppService, ChainInfo } from '@app/app.service'
import { clickEvent, FILE_SIZE_LIMIT } from '@helpers/constants'

import { asyncLoadingGenerator } from '@helpers/decorators'
import './modal-req-check-white-list.scss'

@Component({
  selector: 'modal-req-check-white-list',
  templateUrl: 'modal-req-check-white-list.html',
})
export class ModalReqCheckWhiteList implements OnInit, OnDestroy {
  _localList: { selected: boolean; item: string }[] = []

  @Input() set peers(v) {
    this._localList = v.reduce((acc, cur) => {
      if (!acc.some(x => x.item === cur)) {
        acc.push({ selected: false, item: cur })
      }
      return acc
    }, [])
  }
  get peers() {
    return this._localList.map(x => x.item)
  }
  setRemoving(s, event) {
    s.removing = true
    event.stopPropagation()
    this.hosts.forEach(item => {
      if (s !== item) item.removing = false
    })
  }
  constructor(
    private nodeConfigService: NodeConfigService,
    private loadingController: LoadingController,
    private appService: AppService,
    private snackBar: SnackBar,
    private modal: ModalController
  ) {}
  ngOnInit() {
    // window.addEventListener(clickEvent, this.resetRemoving)
  }
  ngOnDestroy() {
    // window.removeEventListener(clickEvent, this.resetRemoving)
  }
  resetRemoving = () => {
    this.hosts.forEach(s => s.removing = false)
  }
  step: 1 | 2 = 1
  selectMode = false
  hostPrefix = 'host'
  isShowPassword = false
  magic = this.appService.getChainInfo().gensisBlockSignature
  serverName = this.appService.getServerInfo().name

  get selectLength() {
    return this._localList.filter(x => x.selected).length
  }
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
  hosts: { name: string; ctrl: AbstractControl; removing: boolean; index: number }[] = []
  @ViewChild(FormGroupDirective) formDirective
  @ViewChild('scroller') scroller
  form = new FormGroup({})
  mode: 'batch' | 'single' = 'batch'

  confirmSelect() {
    this._localList = this._localList.filter(x => !x.selected)
    this.snackBar.success('删除成功')
  }
  back() {
    if (this.step === 2) {
      this.switchToListPage()
    } else {
      this.modal.dismiss(this.peers)
    }
  }
  confirm() {
    this.modal.dismiss(this.peers)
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
  switchToAddNodePage() {
    this.addHost()
    this.step = 2
  }
  switchToListPage() {
    this.hosts = []
    if (this.form) {
      Object.keys(this.form.controls).forEach(x => {
        this.form.removeControl(x)
      })
    }
    if (this.formDirective) {
      this.formDirective.resetForm()
    }
    if (this.nodeInput) {
      this.nodeInput.nativeElement.value = ''
    }
    this.node = null
    this.errorMessage = null
    this.step = 1
  }
  handleCheckAllChange(checked) {
    this._localList.forEach(x => (x.selected = checked))
  }
  appendPeers(p: string[]) {
    let count = 0
    this._localList = p.reduce((acc, cur) => {
      if (!this._localList.some(k => k.item === cur)) {
        acc.push({ selected: false, item: cur })
        count++
      }
      return acc
    }, this._localList)
    this.snackBar.success('成功添加' + count + '个')
  }

  @asyncLoadingGenerator()
  async submit() {
    if (this.form.status === 'INVALID') return
    const hosts = Object.keys(this.form.value).map(x => this.form.value[x])
    this.appendPeers(hosts)
    this.switchToListPage()
  }

  @asyncLoadingGenerator()
  async submitBatch() {
    if (!this.node) return
    try {
      const json: any = await new Promise((resolve, reject) => {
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
      if (!Array.isArray(json)) return (this.errorMessage = '文件格式不对，未读取到数组')
      // const hosts = json.reduce((acc, cur) => {
      //   if (cur.host) {
      //     acc.push(cur.host)
      //   }
      //   return acc
      // }, [])
      this.appendPeers(json.filter(item => {
        return typeof item === 'string' && ipReg.test(item)
      }))
      this.switchToListPage()
    } catch (e) {
      console.error(e)
      this.errorMessage = '文件解析失败'
    }
  }
  addHost() {
    const existsValidator = control => {
      const v = control.value
      if (v && v.length > 0) {
        if (this._localList.some(x => x.item === v)) {
          return { exists: true }
        }
        return null
      }
      return null
    }
    const c = new FormControl('', [Validators.required, Validators.pattern(ipReg), existsValidator])

    const index = this.hosts.length + 1
    const name = `${this.hostPrefix}_${index}`
    const item = { name, ctrl: c, removing: false, index }
    this.hosts.splice(0, 0, item)
    this.form.addControl(name, c)
    setTimeout(() => (this.scroller.nativeElement as HTMLDivElement).scrollIntoView({ block: 'end', behavior: 'smooth' }), 10)
  }

  deleteHost(name: string) {
    if (this.hosts.length === 1) {
      return
    }
    const idx = this.hosts.findIndex(x => x.name === name)
    if (idx >= 0) {
      this.hosts.splice(idx, 1)
      this.form.removeControl(name)
    }
  }
}
