import { Component, ViewChild } from '@angular/core'
import './chain-admin-manage.scss'
import { Api } from '@app/app.api'
import { ActivatedRoute } from '@angular/router'
import { SnackBar } from '@helpers/snackbar'
import { MatCheckbox } from '@angular/material/checkbox'
import { ViewWillEnter, LoadingController, NavController } from '@ionic/angular'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { AppService } from '@app/app.service'
import { pySegSort } from '@helpers/utils'
import { USER_ROLE } from '@helpers/constants'

interface AdminData {
  email: string
  role: number
  name: string
  checked: boolean
  bindingGensisBlockSignatures: string[]
  // 用户是否有对其进行更改
  modified: boolean
}
@Component({
  selector: 'chain-admin-manage',
  templateUrl: 'chain-admin-manage.html',
})
export class ChainAdminManage implements ViewWillEnter {
  constructor(
    private api: Api,
    private snackBar: SnackBar,
    private nav: NavController,
    private route: ActivatedRoute,
    private appService: AppService,
    private loadingController: LoadingController
  ) {}
  public otherList: { letter: string; data: AdminData[] }[] = []
  @ViewChild('checkAllRef') checkAllRef: MatCheckbox
  selectMode
  gensisBlockSignature
  @asyncLoadingGenerator()
  async getChainList(event?) {
    if (event) {
      event.target.complete()
    }
    const res = await this.api.getChainList({ limit: 100, offset: 0 })
    const chain = res.data.infos.find(x => x.gensisBlockSignature === this.gensisBlockSignature)
    if (chain) {
      if (this.appService.userIsSuperAdmin) {
        let otherList = []
        const usersRes = await this.api.getUserList()
        if (usersRes.code === 0) {
          otherList = usersRes.data.otherList.filter(x => x.role !== USER_ROLE.Developer)
        }
        chain.manager.forEach(x => {
          const user = otherList.find(m => m.email === x.email)
          if (user) {
            user.checked = true
          }
        })
        this.otherList = pySegSort(otherList)
      } else {
        this.otherList = pySegSort(chain.manager)
      }
    }
  }
  ionViewWillEnter() {
    this.selectMode = this.appService.userIsSuperAdmin
    this.gensisBlockSignature = this.route.snapshot.paramMap.get('gensisBlockSignature')
    this.getChainList()
  }
  getMagic(user) {
    if (!user) {
      return undefined
    }
    if (!user.bindingGensisBlockSignatures || user.bindingGensisBlockSignatures.length === 0) {
      return undefined
    }
    return user.bindingGensisBlockSignatures[0]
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
      v.data.forEach(x => {
        x.checked = true
        x.modified = !x.modified
      })
    })
  }
  deSelectAll() {
    this.otherList.forEach(v => {
      v.data.forEach(x => {
        x.checked = false
        x.modified = !x.modified
      })
    })
  }
  handleCheckChange(item: AdminData, checked: boolean) {
    item.checked = checked
    item.modified = !item.modified
  }
  handleCheckAllChange(checked: boolean) {
    if (checked) {
      this.selectAll()
    } else {
      this.deSelectAll()
    }
  }
  @asyncLoadingGenerator()
  async handleBindAdmins() {
    const bindData: { [email: string]: string[] } = {}
    this.otherList.forEach(v => {
      // const e = v.data.filter(x => x.checked)
      // 有改动的才发
      v.data.filter(x=>x.modified).forEach(n => {
        // const sigs = [...n.bindingGensisBlockSignatures]
        // if(!sigs.includes(this.gensisBlockSignature)){
        //   sigs.push(this.gensisBlockSignature)
        // }
        bindData[n.email] = n.bindingGensisBlockSignatures || []
        if (n.checked) {
          if (!bindData[n.email].includes(this.gensisBlockSignature)) bindData[n.email].push(this.gensisBlockSignature)
        } else {
          if (bindData[n.email].includes(this.gensisBlockSignature)) {
            bindData[n.email].splice(
              bindData[n.email].findIndex(item => item === this.gensisBlockSignature),
              1
            )
          }
        }
      })
    })
    
    let r = { code: 0 }
    if (Object.keys(bindData).length > 0) {
      // 用户有进行更改
      r = await this.api.batchBindChain({ bindData })
    }
    if (r.code === 0) {
      this.snackBar.success('绑定成功')
      setTimeout(() => {
        this.otherList = []
        this.nav.back()
      }, 400)
    } else {
      this.snackBar.error(`r_${r.code}`)
    }
  }
}
