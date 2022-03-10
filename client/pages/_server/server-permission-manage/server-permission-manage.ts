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
    private confirm: Confirm,
    private loadingController: LoadingController
  ) {}

  public list: State[] = []

  loading = false

  ROLE = USER_ROLE

  roles = [
    { name: 'anyone', role: USER_ROLE.Anyone },
    { name: 'superAdmin', role: USER_ROLE.SuperAdmin },
    { name: 'admin', role: USER_ROLE.ChainAdmin },
    { name: 'developer', role: USER_ROLE.Developer },
    { name: 'om', role: USER_ROLE.OM },
  ]
  hasPerm(perm: number, role: USER_ROLE) {
    return (perm & role) === role || perm === 0 // perm===0 is anyone
  }
  canSubmit = false

  async initList(event?) {
    if (this.loading) {
      return
    }
    this.loading = true

    const res = await this.api.getPermissions()
    if (event) {
      event.target.complete()
    }
    if (res.code === 0) {
      this.list = res.data
        .sort((a, b) => a.interfaceName.localeCompare(b.interfaceName))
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
  }
  async handleSubmit() {
    const params = this.list
      .filter((x) => x.changed)
      .map((x) => {
        let auth = 0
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
