import { Component, ViewChild } from '@angular/core'
import './chain-admin-manage.scss'
import { Api } from '@app/app.api'
import { ActivatedRoute } from '@angular/router'
import { SnackBar } from '@helpers/snackbar'
import { MatCheckbox } from '@angular/material/checkbox'
import { ViewWillEnter, LoadingController, NavController } from '@ionic/angular'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { AppService } from '@app/app.service'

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
  public otherList: { letter: string; data: { email: string; role: number; name: string; checked: boolean; bindingGensisBlockSignatures: string[] }[] }[] = []
  @ViewChild('checkAllRef') checkAllRef: MatCheckbox
  gensisBlockSignature
  @asyncLoadingGenerator()
  async getChainList(event?) {
    let otherList = []
    const usersRes = await this.api.getUserList()
    if (usersRes.code === 0) {
      otherList = usersRes.data.otherList
    }
    const res = await this.api.getChainList({ limit: 100, offset: 0 })
    const chain = res.data.infos.find(x => x.gensisBlockSignature === this.gensisBlockSignature)
    if (chain) {
      chain.manager.forEach(x => {
        const user = otherList.find(m => m.email === x.email)
        if (user) {
          user.checked = true
        }
      })
      this.otherList = pySegSort(otherList)
    }
    if (event) {
      event.target.complete()
    }
  }
  ionViewWillEnter() {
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
      v.data.forEach(x => (x.checked = true))
    })
  }
  deSelectAll() {
    this.otherList.forEach(v => {
      v.data.forEach(x => (x.checked = false))
    })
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
    const bindData: {[email:string]: string[]} = {}
    this.otherList.forEach(v => {
      // const e = v.data.filter(x => x.checked)
      v.data.forEach(n => {
        // const sigs = [...n.bindingGensisBlockSignatures]
        // if(!sigs.includes(this.gensisBlockSignature)){
        //   sigs.push(this.gensisBlockSignature)
        // }
        bindData[n.email] = n.bindingGensisBlockSignatures || []
        if (n.checked) {
          if (!bindData[n.email].includes(this.gensisBlockSignature)) bindData[n.email].push(this.gensisBlockSignature)
        } else {
          if (bindData[n.email].includes(this.gensisBlockSignature)) {
            bindData[n.email].splice(bindData[n.email].findIndex(item => item === this.gensisBlockSignature), 1)
          }
        }
      })
    })
    const r = await this.api.batchBindChain({bindData})
    if (r.code === 0) {
      this.snackBar.success('绑定成功')
      this.nav.back()
    } else {
      this.snackBar.error(`r_${r.code}`)
    }
  }
}
function pySegSort(arr, empty?) {
  // if (!String.prototype.localeCompare) return null
  const letters = '*abcdefghjklmnopqrstwxyz'.split('')
  const zh = '阿八嚓哒妸发旮哈讥咔垃痳拏噢妑七呥扨它穵夕丫帀'.split('')

  let segs = []
  let curr
  letters.forEach((item, index) => {
    curr = { letter: item, data: [] }
    arr.forEach(item2 => {
      if ((!zh[index - 1] || zh[index - 1].localeCompare(item2.name, 'zh') <= 0) && item2.name.localeCompare(zh[index], 'zh') == -1) {
        curr.data.push(item2)
      }
    })
    if (empty || curr.data.length) {
      segs.push(curr)
      curr.data.sort(function(a, b) {
        return a.name.localeCompare(b.name, 'zh')
      })
    }
  })

  return segs
}
