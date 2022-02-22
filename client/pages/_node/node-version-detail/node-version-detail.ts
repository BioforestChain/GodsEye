import { Component, ViewChild } from '@angular/core'
import { LoadingController, ViewWillEnter, ViewWillLeave, NavController } from '@ionic/angular'
import { AppService } from '@app/app.service'
import { Api } from '@app/app.api'
import { IMAGE_FILE_SIZE_LIMIT } from '@helpers/constants'
import { NodeService } from '@pages/_node/node.service'
import { FormControl, FormGroup, FormGroupDirective, Validators } from '@angular/forms'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { SnackBar } from '@helpers/snackbar'
import { ActivatedRoute } from '@angular/router'

import './node-version-detail.scss'

@Component({
  selector: 'node-version-detail',
  templateUrl: 'node-version-detail.html',
})
export class NodeVersionDetail implements ViewWillEnter, ViewWillLeave {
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

  handleFileChange(f) {
    if (!f) {
      return
    }
    // Object.keys(this.form.controls).forEach(key => {
    //   this.form.get(key).updateValueAndValidity()
    // })
    this.file = f
  }
  handleImageFileChange(files) {
    for (let i = 0; i < files.length; i++) {
      const f = files[i]

      if (i + this.uploadImages.length >= 9) {
        return
      }
      if (f.size > IMAGE_FILE_SIZE_LIMIT) {
        this.snackBar.error('文件大小超出限制')
        break
      }
      const reader = new FileReader()
      reader.onload = (e) => {
        this.uploadImages.push({ index: this.uploadImages.length, name: f.name, dataUrl: e.target.result as string, file: f })
      }
      reader.readAsDataURL(f)
    }
  }
  get canAddImage() {
    return this.uploadImages.length < 9
  }
  usingMode: 'view' | 'add' = 'view'
  version
  os
  use
  gensisBlockSignature = this.appService.getChainInfo().gensisBlockSignature
  serverInfo = this.appService.getServerInfo()
  appTypes = [
    // { value: 2, label: '移动节点' },
    { value: 1, label: 'PC节点' },
  ]
  _osTypes = [
    { value: 'win32', label: 'Windows', type: 1 },
    { value: 'linux', label: 'Linux', type: 1 },
    { value: 'ios', label: 'iOS', type: 2 },
    { value: 'android', label: 'Android', type: 2 },
  ]
  get osTypes() {
    const v = this.form.controls['packageType'].value
    if (!v) {
      return this._osTypes
    } else {
      return this._osTypes.filter((x) => x.type === v)
    }
  }
  useTypes = [
    { label: '节点程序', value: 1 },
    { label: '升级程序', value: 2 },
  ]
  versionTypes = [
    { label: '部署版', value: 3 },
    { label: '尝鲜版', value: 2 },
    { label: '稳定版', value: 1 },
  ]
  getAppTypeName(os) {
    const osType = this._osTypes.find((x) => x.value === os)
    if (osType) {
      const appType = this.appTypes.find((x) => x.value === osType.type)
      if (appType) {
        return appType.label
      }
    }
    return '--'
  }
  getOSName(osValue) {
    const v = this._osTypes.find((x) => x.value === osValue)
    if (v) {
      return v.label
    }
    return osValue
  }
  getVersionName(v) {
    if (!v) return
    return this.versionTypes.find((item) => item.value === v).label
  }
  getUseName(v) {
    if (!v) return
    return this.useTypes.find((item) => item.value === v).label
  }
  @ViewChild(FormGroupDirective) formDirective
  form = new FormGroup({
    version: new FormControl('', [Validators.required, Validators.pattern(/^v?\d(\d?){3}(\.\d(\d?){3}){2}$/i)]),
    packageType: new FormControl(1, [Validators.required]),
    os: new FormControl('win32', [Validators.required]),
    use: new FormControl(1, [Validators.required]),
    versionType: new FormControl(1, [Validators.required]),
    content: new FormControl('', [Validators.required]),
    height: new FormControl('', [Validators.required, Validators.min(1)]),
  })

  @ViewChild('uploadBox') uploadBox
  @ViewChild('fileInput') fileInput
  file
  @ViewChild('imageInput') imageInput
  uploadImages: { index: number; name: string; dataUrl: string; file: File }[] = []
  currentImageViewIndex: number | null = null
  loading = false
  getVersionImage(name) {
    return this.api.getVersionImageUrl(this.version, this.os, this.use, this.gensisBlockSignature, name)
  }
  removeImage(index: number) {
    const idx = this.uploadImages.findIndex((x) => x.index === index)
    if (idx >= 0) {
      this.uploadImages.splice(idx, 1)
      this.imageInput.nativeElement.value = ''
    }
  }
  get canSubmit() {
    if (this.form.controls['version'].pristine) {
      return false
    }
    if (this.form.controls['height'].pristine) {
      return false
    }
    if (this.form.status !== 'VALID' || !this.file) {
      return false
    }
    return true
  }

  async ionViewWillEnter() {
    const m = this.route.snapshot.paramMap.get('mode')
    if (m === 'view' || m === 'add') {
      this.usingMode = m
      if (m === 'add') {
        Object.keys(this.form.controls).forEach((key) => {
          this.form.get(key).setErrors(null)
        })
      }
    }
    this.version = this.route.snapshot.paramMap.get('version')
    this.os = this.route.snapshot.paramMap.get('os')
    this.use = this.route.snapshot.paramMap.get('use')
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
    this.appTypeSub = this.form.controls['packageType'].valueChanges.subscribe((x) => {
      const v = this._osTypes.filter((k) => k.type === x)
      this.form.controls['os'].setValue(v[0].value)
    })
  }
  
  async reloadVersionDetail() {
    this.loading = true
    const res = await this.api.getVersionInfo({
      version: this.version,
      os: this.os,
      use: this.use,
      gensisBlockSignature: this.gensisBlockSignature,
    })
    this.loading = false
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
  get isShowingImages() {
    return this.currentImageViewIndex !== null
  }
  ionViewWillLeave() {
    if (this.usingMode === 'view') {
      return
    }
    if (this.appTypeSub) {
      this.appTypeSub.unsubscribe()
    }
    this.currentImageViewIndex = null
  }
  
  async submit() {
    if (this.form.status !== 'VALID') {
      return false
    }
    this.loading = true
    const fd = new FormData()
    Object.keys(this.form.value).forEach((k) => {
      fd.append(k, this.form.value[k])
    })
    fd.append('gensisBlockSignature', this.gensisBlockSignature)
    // fd.append('use', '1')
    fd.append('packageFiles', this.file)
    this.uploadImages.forEach(({ file }) => {
      fd.append('pictures', file)
    })
    const res = await this.api.addVersion(fd)
    this.loading = false
    if (res.code === 0) {
      this.snackBar.success('发布成功')
      await this.nodeService.updateVersionList(true)
      this.nav.back()
    } else {
      this.snackBar.error(`r_${res.code}`)
    }
  }
}
