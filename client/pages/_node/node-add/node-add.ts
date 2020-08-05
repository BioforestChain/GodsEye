import { Component, AfterViewInit, OnDestroy, ViewChild } from '@angular/core'
import { Router } from '@angular/router'
import { LoadingController, IonContent } from '@ionic/angular'

import { SnackBar } from '@helpers/snackbar'
import { Api } from '@app/app.api'
import './node-add.scss'
import { FormGroup, FormControl, Validators, AbstractControl } from '@angular/forms'
import { ipPortReg, passwordReg,nodePasswordReg } from '@helpers/utils'

@Component({
  selector: 'node-add',
  templateUrl: 'node-add.html',
})
export class NodeAdd implements AfterViewInit, OnDestroy {
  @ViewChild('nodeBox') nodeBox
  @ViewChild('nodeInput') nodeInput
  @ViewChild('contentRef') contentRef: IonContent
  mode: 'batch' | 'single' = 'batch'
  node: null | File
  errorCode: null | number
  get canSubmitBatch() {
    if (this.errorCode) return false
    if (!this.node) return false
    return true
  }
  get canSubmit() {
    return this.form.status === 'VALID'
  }
  isShowPassword = false
  secretKeys: { name: string; ctrl: AbstractControl; removing: boolean; index: number }[] = []

  form = new FormGroup({
    nodeIp: new FormControl('', [Validators.required, Validators.pattern(ipPortReg)]),
    nodePassword: new FormControl('', [Validators.required, Validators.pattern(nodePasswordReg)]),
  })

  constructor(private api: Api, private router: Router, private snackBar: SnackBar, private loadingController: LoadingController) {}
  ngAfterViewInit() {
    this.nodeInput.nativeElement.onchange = v => {
      this.node = v.target.files[0] || null
      this.errorCode = null
    }
  }
  reset(field: string) {
    this.form.controls[field].reset('')
  }
  ngOnDestroy() {
    if (this.mode === 'batch') {
      this.nodeInput.nativeElement.onchange = null
    }
  }
  addSecretKey() {
    const c = new FormControl('', [Validators.required, Validators.pattern(passwordReg)])
    const index = this.secretKeys.length + 1
    const name = `secretKey${index}`
    this.secretKeys.push({ name, ctrl: c, removing: false, index })
    this.form.addControl(name, c)
    this.contentRef.scrollToBottom(500)
  }
  deleteSecretKey(name: string) {
    const idx = this.secretKeys.findIndex(x => x.name === name)
    if (idx >= 0) {
      this.secretKeys.splice(idx, 1)
      this.form.removeControl(name)
    }
  }
  async submit() {}
  async submitBatch() {
    if (!this.node) return
    const loading = this.loadingController.create()
    ;(await loading).present()
    const fd = new FormData()
    fd.append('node', this.node)
    const res = await this.api.addChain(fd)
    if (res.code === 0) {
      ;(await loading).dismiss()
      this.snackBar.success(`上传成功`)
      this.router.navigate(['node', 'list'])
    } else {
      if (res.code === 10120 || res.code === 10118) {
        this.errorCode = res.code
      }
      ;(await loading).dismiss()
      this.snackBar.error(`r_${res.code}`)
    }
  }
}
