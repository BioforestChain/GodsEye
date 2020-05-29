import { Component, EventEmitter, HostBinding, OnDestroy, OnInit, ViewChild } from '@angular/core'
import { slideInOutAnimation } from '@helpers/animations'
import { Api } from '@app/app.api'
import { MatSnackBar } from '@angular/material/snack-bar'
import { FormControl, FormGroup, FormGroupDirective, Validators } from '@angular/forms'
import { guid, ipReg } from "@helpers/utils";
import './add.scss'
import cloneDeep from "lodash.clonedeep";
import { ActivatedRoute, Router } from "@angular/router";
import { MatTableDataSource } from "@angular/material/table";

@Component({
  selector: 'node-manage-add',
  templateUrl: 'add.html',
  animations: [slideInOutAnimation],
})
export class Add implements OnInit {
  @HostBinding('@routeAnimation') routeAnimation = true
  public showLoading: boolean = false
  @ViewChild(FormGroupDirective) formDirective
  public form = new FormGroup({})
  public labelList = []
  public ip: string
  constructor(private api: Api, private snackBar: MatSnackBar, private router: Router, private route: ActivatedRoute) {
    this.ip = this.route.parent.snapshot.paramMap.get('ip')
  }
  async ngOnInit() {
    this.api.getNodeAdmin({ ips: [this.ip] }).then(res => {
      if (res.succInfo) {

      }
    })
  }
  addSecret() {
    const g = guid()
    this.labelList.push(g)
    this.form.addControl(g, new FormControl('', [Validators.required]))
  }
  deleteOne(index) {
    this.form.removeControl(this.labelList[index])
    this.labelList.splice(index, 1)
  }
  async submit() {
    if (this.form.status === 'INVALID') {
      return
    }
    const fd = cloneDeep(this.form.value)
    const addresses = this.labelList.map(item => fd[item])
    const params = { ip: this.ip, addresses }
    const res = await this.api.addNodeAdmin(params)
    if (res.status !== 1) {
      this.snackBar.open(res.msg || '操作失败', '关闭', { duration: 2000 })
    } else {
      if (res.failInfo && res.failInfo[0]) {
        this.snackBar.open(res.failInfo[0].message || '操作失败', '关闭', { duration: 5000 })
      } else {
        this.snackBar.open(res.msg || '操作成功', '关闭', { duration: 2000 })
      }
    }
  }
  resetForm() {
    setTimeout(() => {
      this.formDirective.resetForm()
    })
  }
}


