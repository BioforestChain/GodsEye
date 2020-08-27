import { Injectable } from '@angular/core'
import { LoadingController, ModalController, NavController } from '@ionic/angular'
import { AppService } from '@app/app.service'
import { Api } from '@app/app.api'
import { NodeService } from '@pages/_node/node.service'
import { ActivatedRoute } from '@angular/router'
import { SnackBar } from '@helpers/snackbar'
import { Confirm } from '@helpers/confirm'
import { asyncLoadingGenerator } from '@helpers/decorators'

@Injectable()
export class NodeConfigService {
  constructor(
    private api: Api,
    private route: ActivatedRoute,
    private nav: NavController,
    private snackBar: SnackBar,
    private confirm: Confirm,
    private appService: AppService,
    private nodeService: NodeService,
    private loadingController: LoadingController
  ) {
  }
  host
  chainInfo
  @asyncLoadingGenerator()
  async iRouterWillEnter() {
    this.chainInfo = this.appService.getChainInfo()
    this.host = this.route.snapshot.paramMap.get('host')
    if (this.host) {
      const res = await this.api.getSystemConfigInfoDetail({
        hostname: this.host,
        magic: this.chainInfo.magic,
        data: { verifyType: '001', verifyKey: '' }
      })
    }
  }
  async
  @asyncLoadingGenerator()
  async save() {

  }

}
