import { Component, HostBinding, OnInit, ViewChild } from '@angular/core'
import { slideInOutAnimation } from '@helpers/animations'
import { Api } from '@app/app.api'
import { MatSnackBar } from '@angular/material/snack-bar'
import { typeList, useList, osList } from '@helpers/constants'
import './list.scss'
import { MatTableDataSource } from '@angular/material/table'
import { MatPaginator, PageEvent } from '@angular/material/paginator'
import { MatDialog } from '@angular/material/dialog'
import { UpdateVersion } from '@components/update-version/update-version'

@Component({
  selector: 'download-service-list',
  templateUrl: 'list.html',
  animations: [slideInOutAnimation],
})
export class List implements OnInit {
  @HostBinding('@routeAnimation') routeAnimation = true
  constructor(private api: Api, private dialog: MatDialog, private snackBar: MatSnackBar) {
  }
  public typeList = typeList
  public useList = useList
  public osList = osList
  public list
  public length
  public pageIndex = 0
  public pageSize = 10

  @ViewChild(MatPaginator) paginator: MatPaginator
  public columns = ['version', 'versionNumber', 'type', 'height', 'use', 'os', 'operate']
  ngOnInit() {
    this.query()
  }
  query() {
    // version: string //上传的版本 只支持 "1.0.1" 格式的字符串
    // versionNumber:number //版本的数字表示 "1.0.1"=>1000001
    // height: number
    // type: number //数字1或者2,1代表普通更新,2代表强制更新,与heigh字段共用代表区块链到达某个高度时必须更新
    // use: number //数字1或者2,1代表bcf的更新包,2代表升级程序的更新包
    // os: string //该更新包属于哪个操作系统,目前支持 win32 or darwin or linux
    // offset: number //跳过多少条
    // limit: number //返回多少条
    const params = {
      offset: this.pageIndex * this.pageSize,
      limit: this.pageSize
    }
    this.api.queryVersions(params).then(res => {
      console.log(res)
      this.length = res.data.count
      this.list = new MatTableDataSource(res.data.infos)
    })
  }
  getName(key, value) {
    if (key === 'type') {
      return this.typeList.find(item => item.value === value).name
    }
    if (key === 'use') {
      return this.useList.find(item => item.value === value).name
    }
    if (key === 'os') {
      return this.osList.find(item => item.value === value).name
    }
    return '-'
  }
  operateRow(element) {
    const sub = this.dialog.open(UpdateVersion, { data: element, disableClose: true }).afterClosed().subscribe(res => {
      sub.unsubscribe()
      if (res) {
        this.api.putVersions(res).then(res => {
          if (res.status === 1) {
            this.snackBar.open(res.msg || '操作成功', '关闭', { duration: 2000 })
            this.query()
          } else {
            this.snackBar.open(res.msg || '操作失败', '关闭', { duration: 2000 })
          }
        })
      }
    })
  }
  pageEvent(event) {
    this.pageIndex = event.pageIndex
    this.query()
  }
  pageChange() {
    console.log(this.pageEvent)
  }
}


