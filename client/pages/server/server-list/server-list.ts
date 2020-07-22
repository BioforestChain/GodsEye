import { Component, OnInit } from '@angular/core'
import { Router, ActivatedRoute } from '@angular/router'
import { Api } from '@app/app.api'

import './server-list.scss'
import { FormControl, Validators, FormGroupDirective, NgForm, RequiredValidator, Validator, AbstractControl, ValidationErrors, FormGroup } from '@angular/forms'
import { ServerService } from '@app/server.service'
import { ipReg } from '@helpers/utils'
import { Snackbar } from '@components/snackbar/snackbar'
import { FanyiPipe } from '@pipes/fanyi/fanyi'
import { Location } from '@angular/common'

@Component({
  selector: 'server-list',
  templateUrl: 'server-list.html',
})
export class ServerList implements OnInit {
  ngOnInit(): void {}
}
