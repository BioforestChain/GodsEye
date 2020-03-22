import {Component, OnInit} from "@angular/core";
import { MatSnackBar } from '@angular/material/snack-bar'
import { Api } from '@app/app.api'
import { Router } from '@angular/router'

@Component({
  selector: 'index',
  templateUrl: 'index.html'
})
export class Index implements OnInit {
  constructor(private api: Api, private snackBar: MatSnackBar, private router: Router) {
  }
  public uerInfo: {
    authority: string
    user: string,
    status?: number
  } = {
    authority: '',
    user: ''
  }

  async ngOnInit() {
    this.uerInfo = await this.api.getUserInfo()

  }
  async setDelegate() {
    const res = await this.api.setDelegate()
    if (res.status === 200) {
      this.snackBar.open(res.msg, '关闭', { duration: 2000 })
    }
  }
  async unSetDelegate() {
    const res = await this.api.unSetDelegate()
    if (res.status === 200) {
      this.snackBar.open(res.msg, '关闭', { duration: 2000 })
    }
  }
  async logout() {
    const res = await this.api.logout()
    if (res.status === 200) {
      this.snackBar.open('退出成功', '关闭', { duration: 2000 })
      this.router.navigate(['login'])
    }
  }
}
