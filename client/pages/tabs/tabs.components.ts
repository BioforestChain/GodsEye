import { Component, HostBinding, OnInit } from '@angular/core'
import { slideInOutAnimation } from '@helpers/animations'

import { MatSnackBar } from '@angular/material/snack-bar'
import { Router } from '@angular/router'
import { MatDialog } from '@angular/material/dialog'
import { Api } from '@app/app.api'
import { SimpleDialog } from '@components/simple-dialog/simple-dialog'

import './tabs.components.scss'

@Component({
  selector: 'tabs',
  template: `
    <div class="logo">
      <a routerLinkActive="active" routerLink="/">God Eyes</a> 
    </div>
    <div class="net-type">
      <div *ngIf="netType === 'testnet'">当前网络类型：测试网络</div>
      <div *ngIf="netType === 'mainnet'">当前网络类型：正式网络</div>
    </div>
    <div class="tabs-navbar" >
      <nav>
        请选择操作：
        <a routerLinkActive="active" routerLink="batch-delegate">节点身份绑定</a>
        <a *ngIf="userInfo.authority === 'admin'" routerLinkActive="active" routerLink="batch-password">批量修改密码</a>
        <a routerLinkActive="active" routerLink="node-config">节点配置</a>
        <a *ngIf="userInfo.authority === 'admin'" routerLinkActive="active" routerLink="node-manage">节点管理</a>
        <a routerLinkActive="active" routerLink="godeyes-switch">上帝之眼管理</a>
        <a routerLinkActive="active" routerLink="developer-password">开发者口令</a>
        <a *ngIf="userInfo.authority === 'admin'" routerLinkActive="active" routerLink="download-service">下载服务管理</a>
        <button mat-stroked-button (click)="logout()">退出登录</button>
      </nav>
    </div>
    <div class="tabs-content">
      <router-outlet></router-outlet>
    </div>
    <div class="loading" *ngIf="showLoading">
      <mat-spinner color="#000"></mat-spinner>
    </div>
  `,
  animations: [slideInOutAnimation]
})
export class TabsComponents implements OnInit{
  @HostBinding('@routeAnimation') routeAnimation = true

  public userInfo: {
    authority: string
    user: string,
    status?: number
  } = {
    authority: '',
    user: ''
  }
  public showLoading: boolean = false
  public netType: string

  constructor(private api: Api, private snackBar: MatSnackBar, private router: Router, private dialog: MatDialog) {
  }
  async ngOnInit() {
    try {
      this.showLoading = true
      this.userInfo = await this.api.getUserInfo()
      const res = await this.api.getNetType()
      this.netType = res.netType
    } finally {
      this.showLoading = false
    }
  }
  logout() {
    const sub = this.dialog.open(SimpleDialog, { data: { content: '确定要退出登录吗？', btn1: '确定', btn2: '取消' } }).afterClosed().subscribe(async confirm => {
      sub.unsubscribe()
      if (confirm) {
        this.showLoading = true
        const res = await this.api.logout().finally(() => this.showLoading = false)
        if (res.status === 1) {
          this.snackBar.open('退出成功', '关闭', { duration: 2000 })
          this.router.navigate(['login'])
        }
      }
    })
  }
}
