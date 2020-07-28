import { Component, OnInit, ViewChild } from '@angular/core'

import './nodes-chain-list.scss'
import { Api } from '@app/app.api'
import { Router } from '@angular/router'
import { SnackBar } from '@helpers/snackbar'
import * as monent from 'moment'
import { LoadingController } from '@ionic/angular'
import { ServerService, SelectedServer } from '@app/server.service'
import { Confirm } from '@helpers/confirm'
import { MatDrawer } from '@angular/material/sidenav'

@Component({
  selector: 'nodes-chain-list',
  templateUrl: 'nodes-chain-list.html',
})
export class NodesChainList implements OnInit {
  public list: { magic: string; createdAt: string; bnid: string }[]
  server: SelectedServer
  @ViewChild('sidenav') sidenav:MatDrawer;
  constructor(
    private api: Api,
    private snackBar: SnackBar,
    private router: Router,
    private loadingController: LoadingController,
    private serverService: ServerService,
    private confirm: Confirm
  ) {}
  getStatIconSuffix(s: any) {
    if (s.status === 'on') {
      return '_nor'
    } else if (s.status === 'off') {
      return '_dis'
    }
    return ''
  }
  handleServerDetailClick() {
    this.router.navigate(['server-manage'])
  }
  async ngOnInit() {
    const loading = this.loadingController.create()
    try {
      ;(await loading).present()
      this.server = await this.serverService.getCurrentServer()
      if (!this.server) {
        this.router.navigate(['server', 'list'])
      }
      const res = await this.api.getChainList({ limit: 50, offset: 0 })
      this.list = res.data.data.infos.map(item => {
        item.createdAt = monent(item.createdAt).format('YYYY.MM.DD')
        item.bnid = item.bnid === 'c' ? '测试网络' : '正式网络'
        return item
      })
    } catch (e) {
      console.error(e)
      this.list = []
    } finally {
      ;(await loading).dismiss()
    }
  }
  goDetail(magic) {
    console.log(magic)
    this.snackBar.open('Coming soon', 'error')
  }
  async logout() {
    const d = this.confirm.open({
      style: 'regular',
      regularConfig: {
        title: 'logoutServer',
        content: 'logoutServerConfirm',
        actions: [
          { text: 'cancel', action: () => {} },
          {
            text: 'confirm',
            highlight: true,
            action: async () => {
              const res = await this.api.logout()
              if (res.code === 0) {
                await this.sidenav.close()
                this.router.navigate(['server'])
              } else {
                this.snackBar.error(`Res${res.code}`)
              }
            },
          },
        ],
      },
    })
  }
}
