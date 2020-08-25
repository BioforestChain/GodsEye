import { Component, ViewChild } from '@angular/core'

import './node-identity-add.scss'
import { Api } from '@app/app.api'
import { SnackBar } from '@helpers/snackbar'
import { Router, ActivatedRoute } from '@angular/router'
import { AppService, ChainInfo } from '@app/app.service'
import { LoadingController, ViewDidEnter, ViewWillEnter, ViewWillLeave } from '@ionic/angular'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { NodeService } from '../node.service'
import { FILE_SIZE_LIMIT, NODE_LIST_TYPE } from '@helpers/constants'
import { getAddressFromSecret } from '@helpers/utils'
import { mapp2pProtocolHelper } from '@helpers/mapp2p-protocol'

@Component({
  selector: 'node-identity-add',
  templateUrl: 'node-identity-add.html',
})
export class NodeIdentityAdd implements ViewWillEnter, ViewDidEnter, ViewWillLeave {
  @ViewChild('selectionList') selectionList
  @ViewChild('nodeInput') nodeInput

  selectedList: string[]
  nodeList
  result
  nodeListSub
  step: 1 | 2 | 3 | 4 = 1

  constructor(
    private api: Api,
    private snackBar: SnackBar,
    private route: ActivatedRoute,
    public router: Router,
    private appService: AppService,
    private nodeService: NodeService,
    private loadingController: LoadingController,
  ) {
  }

  @asyncLoadingGenerator()
  async ionViewWillEnter() {

  }

  ionViewDidEnter() {

  }

  ionViewWillLeave() {

  }


}
