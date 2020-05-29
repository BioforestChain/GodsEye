import { Component, HostBinding, OnInit, ViewChild } from '@angular/core'
import { slideInOutAnimation } from '@helpers/animations'
import { Api } from '@app/app.api'
import { MatSnackBar } from '@angular/material/snack-bar'
import './list.scss'
import { MatTableDataSource } from '@angular/material/table'
import { MatPaginator } from '@angular/material/paginator'
import { MatDialog } from '@angular/material/dialog'
import { Router } from "@angular/router";
import { SimpleDialog } from "@components/simple-dialog/simple-dialog";

@Component({
  selector: 'node-manage-list',
  templateUrl: 'list.html',
  animations: [slideInOutAnimation],
})
export class List implements OnInit {
  @HostBinding('@routeAnimation') routeAnimation = true
  constructor(private api: Api, private dialog: MatDialog, private snackBar: MatSnackBar, private router: Router) {
  }
  public list
  public length
  public pageIndex = 0
  public pageSize = 10

  @ViewChild('uploadInput') uploadInput
  @ViewChild(MatPaginator) paginator: MatPaginator
  public columns = ['ip', 'secrets', 'netType',/* 'createdAt', 'updatedAt', */'operate']
  ngOnInit() {
    this.query()
  }
  query() {
    const params = {
      offset: this.pageIndex * this.pageSize,
      limit: this.pageSize
    }
    this.api.getNodeInfo(params).then(res => {
      this.length = res.data.count
      this.list = new MatTableDataSource(res.data.infos)
    })
  }
  deleteRow(element) {
    const sub = this.dialog.open(SimpleDialog, { data: { content: '确定要删除IP: ' + element.ip, btn1: '确定', btn2: '取消' } }).afterClosed().subscribe(async confirm => {
      sub.unsubscribe()
      if (confirm) {
        const res = await this.api.deleteNodeInfo({ ip: element.ip })
        if (res.status !== 1) {
          this.snackBar.open(res.msg || '操作失败', '关闭', { duration: 2000 })
        } else {
          this.snackBar.open(res.msg || '操作成功', '关闭', { duration: 2000 })
          this.query()
        }
      }
    })
  }
  pageEvent(event) {
    this.pageIndex = event.pageIndex
    this.query()
  }
  upload() {
    this.uploadInput.nativeElement.onchange = async (v) => {
      this.uploadInput.nativeElement.onchange = null
      const fd = new FormData()
      fd.append('file', v.target.files[0])
      const res = await this.api.uploadNodeInfo(fd)
      if (res.status !== 1) {
        this.snackBar.open(res.msg || '操作失败', '关闭', { duration: 5000 })
      } else {
        this.snackBar.open(res.msg || '操作成功', '关闭', { duration: 2000 })
        this.query()
      }
      this.uploadInput.nativeElement.value = ''
    }
    this.uploadInput.nativeElement.click()
  }
}


