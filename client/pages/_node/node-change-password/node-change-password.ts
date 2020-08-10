import { Component, ViewChild } from '@angular/core'
import './node-change-password.scss'
import { FormControl, FormGroup, FormGroupDirective, Validators } from '@angular/forms'
import { passwordReg } from '@helpers/utils'
import { Api } from '@app/app.api'
import { ActivatedRoute, Router } from '@angular/router'
import { AppService } from '@app/app.service'
import { SnackBar } from '@helpers/snackbar'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { LoadingController } from '@ionic/angular'

@Component({
  selector: 'node-change-password',
  templateUrl: 'node-change-password.html',
})
export class NodeChangePassword {
  @ViewChild(FormGroupDirective) formDirective
  public isShowPassword = false
  public form = new FormGroup({
  })
  ip: string
  isBatch: boolean = false
  constructor(
    private api: Api,
    private router: Router,
    private appService: AppService,
    private snackBar: SnackBar,
    private route: ActivatedRoute,
    private loadingController: LoadingController
  ) {
    this.ip = this.route.snapshot.paramMap.get('email')
    if (this.ip === 'null') {
      this.isBatch = true
    }
  }
  @asyncLoadingGenerator()
  async submit() {

  }
}
