import { Component, OnInit } from '@angular/core'

import './server-account-manage.scss'
import { Api } from '@app/app.api'
import { Router } from '@angular/router'
import { SnackBar } from '@helpers/snackbar'
import { LoadingController, ViewWillEnter } from '@ionic/angular'

@Component({
  selector: 'server-account-manage',
  templateUrl: 'server-account-manage.html',
})
export class ServerAccountManage implements ViewWillEnter {
  constructor(private api: Api, private snackBar: SnackBar, private router: Router,private loadingController:LoadingController) {
  }
  public me: { email: string, role: number, name: string }
  public otherList: { letter: string, data: { email: string, role: number, name: string }[] }[] = []

  async initList() {
    const loading = this.loadingController.create()
    ;(await loading).present()
    const res = await this.api.getUserList()
    this.me = res.data.me
    this.otherList = pySegSort(res.data.otherList)
    ;(await loading).dismiss()
  }
  ionViewWillEnter() {
    this.initList()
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
