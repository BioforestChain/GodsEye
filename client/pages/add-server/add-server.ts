import { Component } from '@angular/core'
import { Router } from '@angular/router'
import { Api } from '@app/app.api'

import './add-server.scss'
import {
  FormControl,
  Validators,
  FormGroupDirective,
  NgForm,
  RequiredValidator,
  Validator,
  AbstractControl,
  ValidationErrors,
} from '@angular/forms'
import { ServerService } from '@app/server.service'
import { isIpAddress } from '@helpers/utils'

@Component({
    selector: 'add-server',
    templateUrl: 'add-server.html',
})
export class AddServer {
  constructor(private api: Api, private router: Router, private serverService: ServerService) {
    this.serverNameFormControl.setAsyncValidators(this.validateName)
    this.serverIpFormControl.setAsyncValidators(this.validateIp)
    this.serverIpFormControl.updateValueAndValidity()
    this.serverNameFormControl.updateValueAndValidity()
  }
  serverIp = ''
  serverName = ''
  validateName = async (control: AbstractControl): Promise<ValidationErrors | null> => {
    return new Promise((resolve, reject) => {
      const v = control.value
      if (!v) {
        resolve({ required: true })
      }
      if (v.length < 4 || v.length > 12) {
        resolve({ length: true })
      }

      this.serverService.getServers().then(list => {
        if (list.some(x => x.name === v)) {
          resolve({ exists: true })
        } else {
          resolve(null)
        }
      })
    })
  }
  validateIp = async (control: AbstractControl): Promise<ValidationErrors | null> => {
    return new Promise((resolve, reject) => {
      const v = control.value
      if (!v) {
        resolve({ required: true })
      }
      const parts: string[] = v.split(':')
      if (parts.length < 2) {
        resolve({ invalid: true }) //missing port
      }
      const port = Number.parseInt(parts[1])

      if (Number.isNaN(port) || port <= 0 || port > 65535) {
        resolve({ invalid: true })
      }

      if (!isIpAddress(parts[0])) {
        resolve({ invalid: true })
      }
      this.serverService.getServers().then(list => {
        const predicate = x => x.ip === parts[0] && x.port === port
        if (list.some(predicate)) {
          resolve({ exists: true })
        } else {
          resolve(null)
        }
      })
    })
  }
  serverNameFormControl = new FormControl('')
  serverIpFormControl = new FormControl('')
  updateServerIp(e: any) {
    this.serverIp = e.target.value
  }
  updateServerName(e: any) {
    this.serverName = e.target.value
  }
  get canSubmit() {
    return this.serverIpFormControl.status === 'VALID' && this.serverNameFormControl.status === 'VALID'
  }
  async handleSubmit() {
    try {
      const parts: string[] = this.serverIp.split(':')
      this.serverService.addServer({ name: this.serverName, ip: parts[0], port: Number.parseInt(parts[1]) })
      this.serverIp = ''
      this.serverName = ''
    } catch (e) {
      console.log(e)
    }
  }
}
