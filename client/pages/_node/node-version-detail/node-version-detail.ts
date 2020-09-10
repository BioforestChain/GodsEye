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
  versionInfo = {
    version: '1.0.4',
    height: 11122,
    file: 'v1.0.4.zip',
    os: 'mac',
    operator: '三类飞机',
    uploadTime: '2020.06.26',
    releaseTime: '2020.06.26',
    remark: ' 本次更新了如下内容。。。',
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
          this.uploadImages.push({ index: this.uploadImages.length, name: f.name, dataUrl: e.target.result as string })
        }
        reader.readAsDataURL(f)
      }
    }
  }
  get canAddImage() {
    return this.uploadImages.length < 9
  }
  usingMode: 'view' | 'edit' | 'add' = 'view'
  version
  appTypes = [
    { value: 'mobile', label: '移动节点' },
    { value: 'pc', label: 'PC节点' },
  ]
  _osTypes = [
    { value: 'windows', label: 'Windows', type: 'pc' },
    { value: 'linux', label: 'Linux', type: 'pc' },
    { value: 'macos', label: 'MAC OS', type: 'pc' },
    { value: 'ios', label: 'iOS', type: 'mobile' },
    { value: 'android', label: 'Android', type: 'mobile' },
  ]
  get osTypes() {
    const v = this.form.controls['appType'].value
    if (!v) {
      return this._osTypes
    } else {
      return this._osTypes.filter(x => x.type === v)
    }
  }
  versionTypes = [
    { value: 'alpha', label: '尝鲜版' },
    { value: 'stable', label: '稳定版' },
  ]
  form = new FormGroup({
    version: new FormControl('1.0.2', [Validators.required]),
    appType: new FormControl('mobile', [Validators.required]),
    os: new FormControl('android', [Validators.required]),
    type: new FormControl('alpha', [Validators.required]),
    remark: new FormControl(''),
    updateBlockHeight: new FormControl('', [Validators.required]),
  })

  @ViewChild('uploadBox') uploadBox
  @ViewChild('fileInput') fileInput
  file

  @ViewChild('imageInput') imageInput
  uploadImages: { index: number; name: string; dataUrl: string }[] = []

  removeImage(index: number) {
    const idx = this.uploadImages.findIndex(x => x.index === index)
    if (idx > 0) {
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
    if (m === 'view' || m === 'edit' || m === 'add') {
      this.usingMode = m
    }
  }
  ionViewWillEnter() {
    this.version = this.route.snapshot.paramMap.get('version')
    if (this.version === 'null') {
      this.version = ''
      if (this.usingMode !== 'add') {
        this.snackBar.error('缺少版本字段')
        this.nav.back()
      }
    }
    if (this.usingMode === 'view') {
      return
    }
    if (this.usingMode === 'edit') {
      this.form.controls['version'].disable()
    }
    this.appTypeSub = this.form.controls['appType'].valueChanges.subscribe(x => {
      const v = this._osTypes.filter(k => k.type === x)
      this.form.controls['os'].setValue(v[0].value)
    })
  }
  get title() {
    switch (this.usingMode) {
      case 'add':
        return '发布版本'
      case 'view':
        return '版本详情'
      case 'edit':
        return '编辑版本'
    }
  }
  ionViewWillLeave() {
    if (this.usingMode === 'view') {
      return
    }
    if (this.appTypeSub) {
      this.appTypeSub.unsubscribe()
    }
  }
}
