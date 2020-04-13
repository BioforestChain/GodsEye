import { Component, HostBinding } from '@angular/core'
import './godeyes-switch.scss'
import { MatSnackBar } from '@angular/material/snack-bar'
import { NodeSecret } from '@components/node-secret/node-secret'
import { MatDialog } from '@angular/material/dialog'
import { slideInOutAnimation } from '@helpers/animations'
import { Api } from '@app/app.api'

@Component({
  selector: 'godeyes-switch',
  templateUrl: 'godeyes-switch.html',
  animations: [slideInOutAnimation]
})
export class GodeyesSwitch {
  @HostBinding('@routeAnimation') routeAnimation = true
  constructor(private snackBar: MatSnackBar, private dialog: MatDialog, private api: Api) {
  }
  async shutdown(flag) {
    if (flag) {
      const sub = this.dialog.open(NodeSecret, {}).afterClosed().subscribe(async password => {
        sub.unsubscribe()
        if (!password) {
          this.snackBar.open('已取消操作', '关闭', { duration: 2000 })
          return
        }
        const res = await this.api.shutDown({ password })
        if (res.status !== 1) {
          this.snackBar.open(res.msg || '操作失败', '关闭', { duration: 2000 })
        } else {
          this.snackBar.open(res.msg || '操作成功', '关闭', { duration: 2000 })
        }
      })
    } else {
      const res = await this.api.cancelShutDown()
      if (res.status !== 1) {
        this.snackBar.open(res.msg || '操作失败', '关闭', { duration: 2000 })
      } else {
        this.snackBar.open(res.msg || '操作成功', '关闭', { duration: 2000 })
      }
    }
  }
}
