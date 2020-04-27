import { Component, EventEmitter, HostBinding, OnDestroy, OnInit, ViewChild } from '@angular/core'
import { slideInOutAnimation } from '@helpers/animations'
import { Api } from '@app/app.api'
import { MatSnackBar } from '@angular/material/snack-bar'
import './download-service.scss'
import { FormControl, FormGroup, FormGroupDirective, Validators } from '@angular/forms'

@Component({
  selector: 'download-service',
  templateUrl: 'download-service.html',
  animations: [slideInOutAnimation],
})
export class DownloadService implements OnInit {
  @HostBinding('@routeAnimation') routeAnimation = true
  public showLoading: boolean = false
  @ViewChild(FormGroupDirective) uploadFormDirective
  @ViewChild('fileInput') fileInput
  private versionReg = /^(v|V)?(\d(\.\d+){2})+$/
  public uploadForm = new FormGroup({
    file: new FormControl('', [
      Validators.required
    ]),
    version: new FormControl('', [
      Validators.required
    ], (control) => {
      if (this.versionReg.test(control.value)) {
        return Promise.resolve(null)
      } else {
        return Promise.resolve({ format: true })
      }
    }),
    description: new FormControl('', [
      Validators.required
    ]),
    content: new FormControl('', [
      Validators.required
    ]),
    type: new FormControl('', [
      Validators.required
    ]),
    // height: new FormControl('', [
    //   Validators.required
    // ]),
    use: new FormControl('', [
      Validators.required
    ]),
    os: new FormControl('', [
      Validators.required
    ])
  })
  // 1代表普通更新,2代表强制更新
  public typeList = [
    { value: 1, name: '普通更新' },
    { value: 2, name: '强制更新' }
  ]
  public useList = [
    { value: 1, name: 'bcf的更新包' },
    { value: 2, name: '升级程序的更新包' }
  ]
  // win32 or darwin or linux
  public osList = [
    { value: 'win32', name: 'win32' },
    { value: 'darwin', name: 'darwin' },
    { value: 'linux', name: 'linux' }
  ]
  private file: File
  constructor(private api: Api, private snackBar: MatSnackBar) {
  }
  ngOnInit() {
  }
  async submit() {
    if (this.uploadForm.status === 'INVALID') {
      return
    }
    const fd = new FormData()
    fd.append('file', this.file)
    fd.append('version', this.uploadForm.controls['version'].value)
    fd.append('description', this.uploadForm.controls['description'].value)
    fd.append('content', this.uploadForm.controls['content'].value)
    const type = this.uploadForm.controls['type'].value
    fd.append('type', type)
    if (type == 2) {
      fd.append('height', this.uploadForm.controls['height'].value)
    }
    fd.append('use', this.uploadForm.controls['use'].value)
    fd.append('os', this.uploadForm.controls['os'].value)
    this.showLoading = true
    const res = await this.api.downloadServiceManage(fd).finally(() => this.showLoading = false)
    if (res.status !== 1) {
      this.snackBar.open(res.msg || '操作失败', '关闭', { duration: 2000 })
    } else {
      this.snackBar.open(res.msg || '操作成功', '关闭', { duration: 2000 })
      this.resetForm()
    }
  }
  resetForm() {
    setTimeout(() => {
      this.uploadFormDirective.resetForm()
      this.file = null
      this.uploadForm.removeControl('height')
    })
  }
  typeChange() {
    const v = this.uploadForm.controls.type.value
    if (v == 1) {
      this.uploadForm.removeControl('height')
    }
    if (v == 2) {
      this.uploadForm.addControl('height', new FormControl('', [
        Validators.required
      ], (control) => {
        if (control.value < 0) return Promise.resolve({ positive: true })
        if (control.value != parseInt(control.value)) return Promise.resolve({ integer: true })
        return Promise.resolve(null)
      }))
    }
  }
  uploadFile() {
    this.fileInput.nativeElement.onchange = (v) => {
      const f: File = v.target.files[0]
      if (f) {
        if (!/^\W+\.(zip)$/.test(f.name)) {
          this.snackBar.open('目前只支持zip文件', '关闭', { duration: 2000 })
          this.fileInput.nativeElement.value = ''
          return
        }
        this.file = v.target.files[0]
        this.uploadForm.controls['file'].setValue(v.target.files[0].name)
      } else {
        this.file = null
        this.uploadForm.controls['file'].setValue('')
      }
    }
    this.fileInput.nativeElement.click()
  }
}


