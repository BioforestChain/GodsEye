import { Component, ViewChild, Input } from '@angular/core'
import { Location } from '@angular/common'
import './node-add-secret.scss'
import { Router, ActivatedRoute } from '@angular/router'
import { Api } from '@app/app.api'
import { SnackBar } from '@helpers/snackbar'
import { LoadingController, ViewWillEnter } from '@ionic/angular'
import { AppService, ChainInfo } from '@app/app.service'
import { AbstractControl, FormGroup, FormControl, Validators } from '@angular/forms'
import { ipPortReg, getAddressFromSecret } from '@helpers/utils'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { mapp2pProtocolHelper } from '@helpers/mapp2p-protocol'

@Component({
  selector: 'node-add-secret',
  templateUrl: 'node-add-secret.html',
})
export class NodeAddSecret implements ViewWillEnter{
  constructor(
    private api: Api,
    private location: Location,
    private router: Router,
    private route: ActivatedRoute,
    private snackBar: SnackBar,
    private loadingController: LoadingController,
    private appService: AppService
  ) {}
  ip=''
  mode:'single'|'batch' = 'batch'
  ionViewWillEnter(): void {
    this.ip = this.route.snapshot.paramMap.get('ip')
    this.mode = this.route.snapshot.paramMap.get('mode') as any
  }
  pageStatus: 'input' | 'result' = 'input'
  result = {
    successCount: 0,
    failedCount: 0,
  }
  goBack() {
    this.location.back()
  }
  handleAddDelegateComplete(res) {
    this.result.successCount = res.successCount
    this.result.failedCount = res.failCount
    this.pageStatus = 'result'
  }
}
