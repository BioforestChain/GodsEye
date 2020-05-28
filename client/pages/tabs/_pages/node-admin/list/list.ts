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
  public ip: string
  constructor(private api: Api, private dialog: MatDialog, private snackBar: MatSnackBar, private router: Router, private route: ActivatedRoute) {
    this.ip = this.route.parent.snapshot.paramMap.get('ip')
  }
  public list
  public length

  public columns = ['adminAddress', 'adminAddTime', 'adminName']
  ngOnInit() {
    this.query()
  }
  query() {
    this.api.getNodeAdmin({ ips: [this.ip] }).then(res => {
      if (res.succInfo) {
        this.list = new MatTableDataSource(res.succInfo)
      }
      if (res.failInfo[0]) {
        this.snackBar.open(res.failInfo[0].message || '操作失败', '关闭', { duration: 5000 })
      }
    })
  }
}


