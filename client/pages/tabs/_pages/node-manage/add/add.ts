import { Component, HostBinding, OnInit, ViewChild } from '@angular/core'
import { slideInOutAnimation } from '@helpers/animations'
import { Api } from '@app/app.api'
import { MatSnackBar } from '@angular/material/snack-bar'
import { FormControl, FormGroup, FormGroupDirective, Validators } from '@angular/forms'
import { guid, ipReg } from "@helpers/utils";
import './add.scss'
import cloneDeep from "lodash.clonedeep";
import { ActivatedRoute, Router } from "@angular/router";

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
  public ip: string
  public edit: boolean = false
  constructor(private api: Api, private snackBar: MatSnackBar, private router: Router, private route: ActivatedRoute) {
    const ip = this.route.snapshot.paramMap.get('ip')
    if (ip) {
      this.ip = ip
      this.edit = true
      this.form.setValue({ ip })
    }
  }
  async ngOnInit() {
    if (this.edit) {
      const params = { offset: 0, limit: 1, ip: this.ip }
      const res = await this.api.getNodeInfo(params)
      const secrets = res.data.infos[0].secrets
      secrets.map(item => {
        const g = guid()
        this.secretLabelList.push(g)
        this.form.addControl(g, new FormControl(item, [Validators.required]))
        return { [g]: item }
      })
    } else {
      this.addSecret()
    }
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
    if (this.edit) {
      const params = {
        ip: this.ip,
        newInfo: {
          secrets,
          ip: fd.ip
        }
      }
      const res = await this.api.putNodeInfo(params)
      if (res.status !== 1) {
        this.snackBar.open(res.msg || '操作失败', '关闭', { duration: 2000 })
      } else {
        this.snackBar.open(res.msg || '操作成功', '关闭', { duration: 2000 })
        setTimeout(() => {
          this.router.navigate(['..', 'list'])
        }, 2000)
      }
    } else {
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
  }
  resetForm() {
    setTimeout(() => {
      this.formDirective.resetForm()
    })
  }
}


