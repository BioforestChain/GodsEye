import { Component } from '@angular/core'
import { Router } from '@angular/router'
import { Api } from '@app/app.api'

import './add-server.scss'
import { FormControl, Validators, FormGroupDirective, NgForm, RequiredValidator, Validator, AbstractControl, ValidationErrors } from '@angular/forms'
import { ErrorStateMatcher } from '@angular/material/core'
import { AppService } from '@app/app.service'
import { ipReg } from '@helpers/utils'

@Component({
    selector: 'add-server',
    templateUrl: 'add-server.html',
})
export class AddServer {
    constructor(private api: Api, private router: Router, private appService: AppService) {}
    serverIp = ''
    serverName = ''
    validateName = (control: AbstractControl): ValidationErrors => {
        const v = control.value
        if (!v) {
            return { required: true }
        }
        if (v.length < 4 || v.length > 12) {
            return { length: true }
        }
        // const list = this.serverService.getServers()
        // if (list.some(x => x.name === v)) {
        //     return { exists: true }
        // }
    }
    validateIp = (control: AbstractControl): ValidationErrors => {
        const v = control.value
        if (!v) {
            return { required: true }
        }
        // if (!ipReg(v)) {
        //     return { invalid: true }
        // }
        // const list = this.serverService.getServers()
        // if (list.some(x => x.ip === v)) {
        //     return { exists: true }
        // }
    }
    serverNameFormControl = new FormControl('', [this.validateName])

    serverIpFormControl = new FormControl('', [this.validateIp])
    updateServerIp(e: any) {
        this.serverIp = e.target.value
    }
    updateServerName(e: any) {
        this.serverName = e.target.value
    }
    get canSubmit() {
        return this.serverIpFormControl.status === 'VALID' && this.serverNameFormControl.status === 'VALID'
    }
}
