import { Component, EventEmitter, HostBinding, OnDestroy, OnInit, ViewChild } from '@angular/core'
import { slideInOutAnimation } from '@helpers/animations'
import { Api } from '@app/app.api'
import { MatSnackBar } from '@angular/material/snack-bar'
import { FormControl, FormGroup, FormGroupDirective, Validators } from '@angular/forms'
import { guid, ipReg } from "@helpers/utils";
import './add.scss'
import cloneDeep from "lodash.clonedeep";

@Component({
  selector: 'node-manage-add',
  templateUrl: 'add.html',
  animations: [slideInOutAnimation],
})
export class Add implements OnInit {
  @HostBinding('@routeAnimation') routeAnimation = true
  public showLoading: boolean = false
  @ViewChild(FormGroupDirective) formDirective
  public form = new FormGroup({
    ip: new FormControl('', [
      Validators.required
    ], (control) => {
      if (ipReg.test(control.value)) {
        return Promise.resolve(null)
      } else {
        return Promise.resolve({ format: true })
      }
    }),
  })
  public secretLabelList = []
  constructor(private api: Api, private snackBar: MatSnackBar) {
  }
  ngOnInit() {
    this.addSecret()
  }
  addSecret() {
    const g = guid()
    this.secretLabelList.push(g)
    this.form.addControl(g, new FormControl('', [Validators.required]))
  }
  deleteOne(index) {
    this.form.removeControl(this.secretLabelList[index])
    this.secretLabelList.splice(index, 1)
  }
  async submit() {
    if (this.form.status === 'INVALID') {
      return
    }
    const fd = cloneDeep(this.form.value)
    const secrets = this.secretLabelList.map(item => fd[item])
    const params = {
      ip: fd.ip,
      secrets
    }
    const res = await this.api.addNodeInfo(params)
    if (res.status !== 1) {
      this.snackBar.open(res.msg || '操作失败', '关闭', { duration: 2000 })
    } else {
      this.snackBar.open(res.msg || '操作成功', '关闭', { duration: 2000 })
      this.resetForm()
    }
  }
  resetForm() {
    setTimeout(() => {
      this.formDirective.resetForm()
    })
  }
}


