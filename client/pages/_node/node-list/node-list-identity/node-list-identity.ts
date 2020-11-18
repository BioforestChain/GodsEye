import { Component, OnInit } from '@angular/core'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { Api } from '@app/app.api'
import { SnackBar } from '@helpers/snackbar'
import { AppService } from '@app/app.service'
import { LoadingController } from '@ionic/angular'
import { AnimationDuration } from '@helpers/constants'

@Component({
  selector: 'node-list-identity',
  templateUrl: 'node-list-identity.html',
})
export class NodeListIdentity implements OnInit {
  animationDuration = AnimationDuration
  chainInfo = this.appService.getChainInfo()
  listActive: 0 | 1 | 2 = 0
  disassociateList
  constructor(
    private api: Api,
    private snackBar: SnackBar,
    private appService: AppService,
    private loadingController: LoadingController
  ) {}
  ngOnInit() {
    this.reload()
  }

  @asyncLoadingGenerator()
  async reload() {
    const res = await this.api.getNodeIdentityList({ gensisBlockSignature: this.chainInfo.gensisBlockSignature })
    this.disassociateList = res.data.filter(item => !item.nodeId)
  }
}
