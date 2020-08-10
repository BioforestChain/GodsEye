import { Component, ViewChild } from '@angular/core'
import './node-shutdown.scss'
import { FormControl, FormGroup, FormGroupDirective, Validators } from '@angular/forms'
import { passwordReg } from '@helpers/utils'
import { Api } from '@app/app.api'
import { ActivatedRoute, Router } from '@angular/router'
import { AppService } from '@app/app.service'
import { SnackBar } from '@helpers/snackbar'
import { asyncLoadingGenerator } from '@helpers/decorators'

@Component({
  selector: 'node-shutdown',
  templateUrl: 'node-shutdown.html',
})
export class NodeShutdown {
  @ViewChild(FormGroupDirective) formDirective
  public isShowPassword = false
  public form = new FormGroup({
    email: new FormControl('', [Validators.required]),
    password: new FormControl('', [Validators.required, Validators.pattern(passwordReg)]),
  })
  ip: string
  isBatch: boolean = false
  constructor(
    private api: Api,
    private router: Router,
    private appService: AppService,
    private snackBar: SnackBar,
    private route: ActivatedRoute,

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
