import { Component, HostBinding } from '@angular/core'
import './batch-delegate.scss'
import { slideInOutAnimation } from '@helpers/animations'
import { SimpleDialog } from '@components/simple-dialog/simple-dialog'
import { MatSnackBar } from '@angular/material/snack-bar'
import { Router } from '@angular/router'
import { MatDialog } from '@angular/material/dialog'
import { Api } from '@app/app.api'
import { animate, state, style, transition, trigger } from '@angular/animations'

@Component({
  selector: 'batch-delegate',
  templateUrl: 'batch-delegate.html',
  animations: [
    slideInOutAnimation,
    trigger('openClose', [
      state('true', style({ height: '*' })),
      state('false', style({ height: '0px' })),
      transition('true => false', animate(100)),
      transition('false => true', animate(300))
    ])
  ]
})
export class BatchDelegate {
  public showCard: boolean = false
  public cardTitle: string = ''
  public cardContent: string = ''
  public failInfo: { message: string, ip: string }[] = []
  public succInfo: { message: string, ip: string }[] = []
  public showLoading: boolean = false
  @HostBinding('@routeAnimation') routeAnimation = true
  constructor(private api: Api, private snackBar: MatSnackBar, private router: Router, private dialog: MatDialog) {
  }

  setDelegate() {
    const sub = this.dialog.open(SimpleDialog, { data: { content: '请确认配置文件中的ip列表与受托人列表已配置完毕。', btn1: '确定批量绑定受托人', btn2: '暂不绑定' } }).afterClosed().subscribe(async confirm => {
      sub.unsubscribe()
      if (confirm) {
        this.showLoading = true
        this.showCard = false
        const res = await this.api.setDelegate().finally(() => this.showLoading = false)
        if (res.status === 1) {
          this.cardTitle = '批量绑定受托人'
          this.cardContent = res.msg
          this.showCard = true
          this.failInfo = res.failInfo || []
          this.succInfo = res.succInfo || []
          this.snackBar.open(res.msg, '关闭', { duration: 2000 })
        } else {
          this.snackBar.open(res.msg || '操作失败', '关闭', { duration: 2000 })
        }
      }
    })
  }
  unSetDelegate() {
    const sub = this.dialog.open(SimpleDialog, { data: { content: '请确认配置文件中的ip列表与受托人列表已配置完毕。', btn1: '确定批量解绑受托人', btn2: '暂不解绑' } }).afterClosed().subscribe(async confirm => {
      sub.unsubscribe()
      if (confirm) {
        this.showLoading = true
        this.showCard = false
        const res = await this.api.unSetDelegate().finally(() => this.showLoading = false)
        if (res.status === 1) {
          this.cardTitle = '批量解绑受托人'
          this.cardContent = res.msg
          this.showCard = true
          this.failInfo = res.failInfo || []
          this.succInfo = res.succInfo || []
          this.snackBar.open(res.msg, '关闭', { duration: 2000 })
        } else {
          this.snackBar.open(res.msg || '操作失败', '关闭', { duration: 2000 })
        }
      }
    })
  }

  closeCard() {
    this.showCard = false
  }
}
