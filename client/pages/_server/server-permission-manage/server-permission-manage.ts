import { Component, ViewChild } from '@angular/core'

import './server-permission-manage.scss'
import { Api, ApiPermissionItem } from '@app/app.api'
import { SnackBar } from '@helpers/snackbar'
import { LoadingController, ViewWillEnter, NavController } from '@ionic/angular'
import { MatCheckbox } from '@angular/material/checkbox'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { USER_ROLE } from '@helpers/constants'
import { AppService } from '@app/app.service'
import { zhReg, pySegSort } from '@helpers/utils'
import { Confirm } from '@helpers/confirm'
import { Filter } from '@helpers/filter'

interface State extends ApiPermissionItem {
  omHasPerm: boolean
  superAdminHasPerm: boolean
  chainAdminHasPerm: boolean
  developerHasPerm: boolean
  anyoneHasPerm: boolean
  changed: boolean
}
@Component({
  selector: 'server-permission-manage',
  templateUrl: 'server-permission-manage.html',
})
export class ServerPermissionManage implements ViewWillEnter {
  constructor(
    private api: Api,
    private snackBar: SnackBar,
    public appService: AppService,
    private nav: NavController,
    private filter: Filter,
    private loadingController: LoadingController
  ) {}

  public list: State[] = []
  public filteredList: State[] = []

  loading = false

  isFiltering = false
  criteria = ''

  ROLE = USER_ROLE

  roles = [
    { name: 'anyone', role: USER_ROLE.Anyone },
    { name: 'superAdmin', role: USER_ROLE.SuperAdmin },
    { name: 'admin', role: USER_ROLE.ChainAdmin },
    { name: 'developer', role: USER_ROLE.Developer },
    { name: 'om', role: USER_ROLE.OM },
  ]
  hasPerm(perm: number, role: USER_ROLE) {
    if (perm === 0) {
      return true
    }
    if (role === USER_ROLE.Anyone) {
      return perm === 0
    } else {
      return (perm & role) === role
    }
  }
  canSubmit = false
  filterRef
  toggleFilter() {
    const self = this
    if (this.isFiltering) {
      this.filterRef.dismiss()
      this.isFiltering = false
    } else {
      this.isFiltering = true
      this.filterRef = this.filter.open({
        criteria: self.criteria,
        onQuery(query) {
          self.criteria = query
          if (!query || query === '') {
            self.filteredList = self.list
          } else {
            self.filteredList = self.list.filter((x) => x.interfaceName.indexOf(query) >= 0 || x.mean.indexOf(query) >= 0 || x.path.indexOf(query) >= 0)
          }
        },
      })
      const sub = this.filterRef.afterDismissed().subscribe(() => {
        sub.unsubscribe()
        this.isFiltering = false
      })
    }
  }
  async initList(event?) {
    if (this.loading) {
      return
    }
    this.loading = true

    const res = await this.api.getPermissions()
    if (event) {
      // 下拉刷新清除过滤结果
      if (this.filterRef) {
        this.filterRef.dismiss()
      }
      this.criteria = ''
      event.target.complete()
    }
    if (res.code === 0) {
      this.list = res.data
        .sort((a, b) => a.mean.localeCompare(b.mean))
        .map((x) => {
          const omHasPerm = this.hasPerm(x.auth, USER_ROLE.OM)
          const chainAdminHasPerm = this.hasPerm(x.auth, USER_ROLE.ChainAdmin)
          const developerHasPerm = this.hasPerm(x.auth, USER_ROLE.Developer)
          const superAdminHasPerm = this.hasPerm(x.auth, USER_ROLE.SuperAdmin)
          const anyoneHasPerm = this.hasPerm(x.auth, USER_ROLE.Anyone)
          return {
            ...x,
            omHasPerm,
            chainAdminHasPerm,
            developerHasPerm,
            superAdminHasPerm,
            anyoneHasPerm,
            changed: false,
          } as State
        })
      this.filteredList = this.list
    } else {
      this.snackBar.error(`r_${res.code}`)
    }
    this.loading = false
  }
  ionViewWillEnter() {
    this.initList()
  }
  handlePermissionChange(state: State, role: USER_ROLE, checked: boolean) {
    state.changed = true
    this.canSubmit = true
    let isAnyoneChecked = false
    switch (role) {
      case USER_ROLE.Anyone:
        {
          state.anyoneHasPerm = checked
          isAnyoneChecked = checked
        }
        break
      case USER_ROLE.ChainAdmin:
        state.chainAdminHasPerm = checked
        break
      case USER_ROLE.SuperAdmin:
        state.superAdminHasPerm = checked
        break
      case USER_ROLE.Developer:
        state.developerHasPerm = checked
        break
      case USER_ROLE.OM:
        state.omHasPerm = checked
        break
    }
    if (checked && role === USER_ROLE.Anyone) {
      state.chainAdminHasPerm = true
      state.superAdminHasPerm = true
      state.developerHasPerm = true
      state.omHasPerm = true
    }
    if (!checked && role !== USER_ROLE.Anyone) {
      state.anyoneHasPerm = false
    }
    // 处理都勾选了，全选没自动选
    if (state.chainAdminHasPerm === true &&
      state.superAdminHasPerm === true &&
      state.developerHasPerm === true &&
      state.omHasPerm == true) {
        state.anyoneHasPerm = true;
        isAnyoneChecked = true;
      }
  }

  async handleSubmit() {
    const params = this.list
      .filter((x) => x.changed)
      .map((x) => {
        let auth = 0 // 先假设任何人都可以访问
        if (!x.anyoneHasPerm) {
          // 假如不是的话，才有以下逻辑
          if (x.chainAdminHasPerm) {
            auth |= USER_ROLE.ChainAdmin
          }
          if (x.superAdminHasPerm) {
            auth |= USER_ROLE.SuperAdmin
          }
          if (x.developerHasPerm) {
            auth |= USER_ROLE.Developer
          }
          if (x.omHasPerm) {
            auth |= USER_ROLE.OM
          }
        }
        return { interfaceName: x.interfaceName, auth }
      })
    // console.log(params)
    this.loading = true
    try {
      const res = await this.api.setPermissions({ auths: params })
      if (res.code === 0) {
        this.snackBar.success('设置成功')
        this.nav.back()
      } else {
        this.snackBar.error(`r_${res.code}`)
      }
    } finally {
      this.loading = false
    }
  }
}
