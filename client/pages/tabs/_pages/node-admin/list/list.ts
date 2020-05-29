import { Component, HostBinding, OnInit, ViewChild } from '@angular/core'
import { slideInOutAnimation } from '@helpers/animations'
import { Api } from '@app/app.api'
import { MatSnackBar } from '@angular/material/snack-bar'
import './list.scss'
import { MatTableDataSource } from '@angular/material/table'
import { MatPaginator, PageEvent } from '@angular/material/paginator'
import { MatDialog } from '@angular/material/dialog'
import { ActivatedRoute, Router } from "@angular/router";
import { SimpleDialog } from "@components/simple-dialog/simple-dialog";

@Component({
  selector: 'node-admin-list',
  templateUrl: 'list.html',
  animations: [slideInOutAnimation],
})
export class List implements OnInit {
  @HostBinding('@routeAnimation') routeAnimation = true
  @ViewChild('uploadInput') uploadInput
  public ip: string
  constructor(private api: Api, private dialog: MatDialog, private snackBar: MatSnackBar, private router: Router, private route: ActivatedRoute) {
    this.ip = this.route.parent.snapshot.paramMap.get('ip')
  }
  public list
  public length
  public columns = ['adminAddress', 'adminAddTime', 'adminName']
  public showLoading: boolean = false
  ngOnInit() {
    this.query()
  }
  query() {
    this.showLoading = true
    this.api.getNodeAdmin({ ips: [this.ip] }).then(res => {
      if (res.succInfo) {
        this.list = new MatTableDataSource(res.succInfo)
      }
      if (res.failInfo && res.failInfo[0]) {
        this.snackBar.open(res.failInfo[0].message || '操作失败', '关闭', { duration: 5000 })
      }
    }).finally(() => this.showLoading = false)
  }
  upload() {
    this.uploadInput.nativeElement.onchange = async (v) => {
      this.uploadInput.nativeElement.onchange = null
      const fd = new FormData()
      fd.append('file', v.target.files[0])
      const res = await this.api.uploadNodeAdmin(fd)
      if (res.status !== 1) {
        this.snackBar.open(res.msg || '操作失败', '关闭', { duration: 5000 })
      } else {
        if (res.failInfo && res.failInfo[0]) {
          this.snackBar.open(res.failInfo[0].message || '操作失败', '关闭', { duration: 5000 })
        } else {
          this.snackBar.open(res.msg || '操作成功', '关闭', { duration: 2000 })
        }
        this.query()
      }
      this.uploadInput.nativeElement.value = ''
    }
    this.uploadInput.nativeElement.click()
  }
}


