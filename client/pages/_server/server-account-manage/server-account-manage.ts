import { Component, ViewChild } from '@angular/core'

import './server-account-manage.scss'
import { Api } from '@app/app.api'
import { SnackBar } from '@helpers/snackbar'
import { LoadingController, ViewWillEnter, NavController } from '@ionic/angular'
import { MatCheckbox } from '@angular/material/checkbox'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { USER_ROLE } from '@helpers/constants'
import { AppService } from '@app/app.service'
import { zhReg, pySegSort } from '@helpers/utils'
import { Confirm } from '@helpers/confirm'

@Component({
  selector: 'server-account-manage',
  templateUrl: 'server-account-manage.html',
})
export class ServerAccountManage implements ViewWillEnter {
  @ViewChild('checkAllRef') checkAllRef: MatCheckbox
  constructor(
    private api: Api,
    private snackBar: SnackBar,
    public appService: AppService,
    private nav: NavController,
    private confirm: Confirm,
    private loadingController: LoadingController
  ) {}
  public me: { email: string; role: number; name: string; bindingGensisBlockSignatures: string[] }
  public otherList: {
    letter: string
    data: { email: string; role: number; name: string; checked: boolean; magic: string; gensisBlockSignature: string }[]
  }[] = []
  selectMode = false
  @asyncLoadingGenerator()
  async initList(event?) {
    if (event) {
      event.target.complete()
    }
    const res = await this.api.getUserList()
    this.me = res.data.me
    this.otherList = pySegSort(res.data.otherList)
  }
  ionViewWillEnter() {
    this.initList()
  }
  // notNodeAdmin(role: USER_ROLE) {
  //   return role !== USER_ROLE.NodeAdmin
  // }
  getMagic(user) {
    if (!user) {
      return undefined
    }
    if (!user.magics || user.magics.length === 0) {
      return undefined
    }
    return user.magics.map(x => {
      return x.substring(x.lastIndexOf('_') + 1)
    }).join('、')
  }
  // get newAccountName() {
  //   if (this.appService.userIsSuperAdmin) {
  //     return '管理员'
  //   } else if (this.appService.userIsChainAdmin) {
  //     return '节点管理员'
  //   } else {
  //     return '--'
  //   }
  // }
  getRole(role: USER_ROLE) {
    switch (role) {
      case USER_ROLE.NodeAdmin:
        return 'nodeAdmin'
      case USER_ROLE.ChainAdmin:
        return 'admin'
      case USER_ROLE.SuperAdmin:
        return 'superAdmin'
      default:
        return 'unknown'
    }
  }
  isChainBound(item) {
    return item.bindingGensisBlockSignatures && item.bindingGensisBlockSignatures.length > 0
  }
  get selectedCount() {
    let c = 0
    this.otherList.forEach(v => {
      c += v.data.filter(x => x.checked).length
    })
    return c
  }
  get totalCount() {
    let c = 0
    this.otherList.forEach(v => {
      c += v.data.length
    })
    return c
  }
  selectAll() {
    this.otherList.forEach(v => {
      v.data.forEach(x => (x.checked = true))
    })
  }
  deSelectAll() {
    this.otherList.forEach(v => {
      v.data.forEach(x => (x.checked = false))
    })
  }
  handleDetailClick(item) {
    if (this.selectMode) {
      item.checked = !item.checked
    } else {
      this.nav.navigateForward(['server', 'account-detail', item.email])
    }
  }
  handleCheckAllChange(checked: boolean) {
    if (checked) {
      this.selectAll()
    } else {
      this.deSelectAll()
    }
  }
  toggleBatchDelete() {
    this.selectMode = !this.selectMode
    if (!this.selectMode) {
      this.deSelectAll()
      this.checkAllRef.checked = false
    }
  }
  @asyncLoadingGenerator()
  async doDeleteUser() {
    const emails = []
    this.otherList.forEach(v => {
      const e = v.data.filter(x => x.checked).map(x => x.email)
      emails.push(...e)
    })
    const res = await this.api.batchDeleteUser({ emails })
    if (res.code === 0) {
      this.snackBar.success('删除成功')
      this.selectMode = false
      this.initList()
    } else {
      this.snackBar.error(`r_${res.code}`)
    }
  }
  async handleDeleteUsers() {
    const sub = this.confirm.open({
      type: 'regular',
      content: '是否删除选定用户？',
      btn1: 'cancel',
      btn2: 'confirm',
      // highlight
    }).afterClosed().subscribe(async status => {
      sub.unsubscribe()
      if (status) {
        this.doDeleteUser()
      }
    })

  }
}