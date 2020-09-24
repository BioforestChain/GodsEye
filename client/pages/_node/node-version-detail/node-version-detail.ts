import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core'
import './node-version-detail.scss'
import { LoadingController, ViewWillEnter, ViewWillLeave, NavController } from '@ionic/angular'
import { Subscription } from 'rxjs'
import { AppService, ChainInfo } from '@app/app.service'
import { Api } from '@app/app.api'
import { IMAGE_FILE_SIZE_LIMIT, NODE_LIST_TYPE, FILE_SIZE_LIMIT } from '@helpers/constants'
import { NodeService } from '@pages/_node/node.service'
import { FormControl, FormGroup, FormGroupDirective, Validators } from '@angular/forms'
import { cryptoSha256 } from '@helpers/utils'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { SnackBar } from '@helpers/snackbar'
import { ActivatedRoute } from '@angular/router'

@Component({
  selector: 'node-version-detail',
  templateUrl: 'node-version-detail.html',
})
export class NodeVersionDetail implements OnInit, ViewWillEnter, ViewWillLeave, AfterViewInit {
  constructor(
    private api: Api,
    private snackBar: SnackBar,
    private nav: NavController,
    private appService: AppService,
    private nodeService: NodeService,
    private route: ActivatedRoute,
    private loadingController: LoadingController
  ) {}
  appTypeSub
  versionInfo: any = {}
  get packageName() {
    if (!this.versionInfo) return undefined
    if (!this.versionInfo.files || this.versionInfo.files.length === 0) return undefined
    return this.versionInfo.files[0].name
  }
  ngAfterViewInit(): void {
    if (this.usingMode === 'view') {
      return
    }
    this.fileInput.nativeElement.onchange = v => {
      const f = v.target.files[0] || null
      if (f.size > FILE_SIZE_LIMIT) {
        this.snackBar.error('文件大小超出限制')
      } else {
        this.file = f
      }
    }
    this.imageInput.nativeElement.onchange = v => {
      let acceptedFiles = v.target.files

      for (let i = 0; i < acceptedFiles.length; i++) {
        const f = acceptedFiles[i]

        if (i + this.uploadImages.length >= 9) {
          return
        }
        if (f.size > IMAGE_FILE_SIZE_LIMIT) {
          this.snackBar.error('文件大小超出限制')
          break
        }
        const reader = new FileReader()
        reader.onload = e => {
          this.uploadImages.push({ index: this.uploadImages.length, name: f.name, dataUrl: e.target.result as string, file: f })
        }
        reader.readAsDataURL(f)
      }
    }
  }
  get canAddImage() {
    return this.uploadImages.length < 9
  }
  usingMode: 'view' | 'add' = 'view'
  version
  os
  magic = this.appService.getChainInfo().magic
  serverInfo = this.appService.getServerInfo()
  appTypes = [
    { value: 2, label: '移动节点' },
    { value: 1, label: 'PC节点' },
  ]
  _osTypes = [
    { value: 'win32', label: 'Windows', type: 1 },
    { value: 'linux', label: 'Linux', type: 1 },
    { value: 'macos', label: 'MAC OS', type: 1 },
    { value: 'ios', label: 'iOS', type: 2 },
    { value: 'android', label: 'Android', type: 2 },
  ]
  get osTypes() {
    const v = this.form.controls['packageType'].value
    if (!v) {
      return this._osTypes
    } else {
      return this._osTypes.filter(x => x.type === v)
    }
  }
  versionTypes = [
    { label: '尝鲜版', value: 2 },
    { label: '稳定版', value: 1 },
  ]
  form = new FormGroup({
    version: new FormControl('', [Validators.required]),
    packageType: new FormControl(2, [Validators.required]),
    os: new FormControl('android', [Validators.required]),
    versionType: new FormControl(1, [Validators.required]),
    content: new FormControl(''),
    height: new FormControl('', [Validators.required]),
  })

  @ViewChild('uploadBox') uploadBox
  @ViewChild('fileInput') fileInput
  file

  @ViewChild('imageInput') imageInput
  uploadImages: { index: number; name: string; dataUrl: string; file: File }[] = []
  currentImageViewIndex:number|null = null
  getVersionImage(name){
    return `//${this.serverInfo.host}/version/image?version=${this.version}&os=${this.os}&use=1&magic=${this.magic}&filename=${name}`
  }
  removeImage(index: number) {
    debugger
    const idx = this.uploadImages.findIndex(x => x.index === index)
    if (idx >= 0) {
      this.uploadImages.splice(idx, 1)
    }
  }
  get canSubmit() {
    if (this.form.status !== 'VALID') {
      return false
    }
    if (!this.file) {
      return false
    }

    return true
  }

  ngOnInit() {
    const m = this.route.snapshot.paramMap.get('mode')
    if (m === 'view' || m === 'add') {
      this.usingMode = m
    }
  }
  async ionViewWillEnter() {
    this.version = this.route.snapshot.paramMap.get('version')
    this.os = this.route.snapshot.paramMap.get('os')
    if (this.version === 'null') {
      this.version = ''
      if (this.usingMode === 'view') {
        this.snackBar.error('缺少版本字段')
        this.nav.back()
      }
    }

    if (this.usingMode === 'view') {
      await this.reloadVersionDetail()
      return
    }
    this.appTypeSub = this.form.controls['packageType'].valueChanges.subscribe(x => {
      const v = this._osTypes.filter(k => k.type === x)
      this.form.controls['os'].setValue(v[0].value)
    })
  }
  @asyncLoadingGenerator()
  async reloadVersionDetail() {
    const res = await this.api.getVersionInfo({
      version: this.version,
      os: this.os,
      use: 1,
      magic: this.magic,
    })
    if (res.code === 0) {
      this.versionInfo = res.data
    } else {
      this.snackBar.error(`r_${res.code}`)
      this.nav.back()
    }
  }
  get title() {
    switch (this.usingMode) {
      case 'add':
        return '发布版本'
      case 'view':
        return '版本详情'
    }
  }
  get isShowingImages(){
    return this.currentImageViewIndex!==null
  }
  ionViewWillLeave() {
    if (this.usingMode === 'view') {
      return
    }
    if (this.appTypeSub) {
      this.appTypeSub.unsubscribe()
    }
    this.currentImageViewIndex=null
  }
  @asyncLoadingGenerator()
  async submit() {
    const fd = new FormData()
    Object.keys(this.form.value).forEach(k => {
      fd.append(k, this.form.value[k])
    })
    fd.append('magic', this.magic)
    fd.append('use', '1')
    fd.append('packageFiles', this.file)
    this.uploadImages.forEach(({ file }) => {
      fd.append('pictures', file)
    })
    const res = await this.api.addVersion(fd)
    if (res.code === 0) {
      this.snackBar.success('上传成功')
      this.nav.back()
    } else {
      this.snackBar.error(`r_${res.code}`)
    }
  }
}
