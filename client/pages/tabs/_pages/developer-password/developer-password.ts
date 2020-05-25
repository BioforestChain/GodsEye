import { Component, HostBinding, ViewChild } from '@angular/core'
import './developer-password.scss'
import { FormControl, FormGroup, FormGroupDirective, Validators } from '@angular/forms'
import { MatSnackBar } from '@angular/material/snack-bar'
import { Router } from '@angular/router'
import { MatDialog } from '@angular/material/dialog'
import { slideInOutAnimation } from '@helpers/animations'
import { Api } from '@app/app.api'
import sha256 from 'crypto-js/sha256'

import { base58 } from './devCodeGenerator'
import { animate, state, style, transition, trigger } from '@angular/animations'

@Component({
  selector: 'developer-password',
  templateUrl: 'developer-password.html',
  animations: [
    slideInOutAnimation,
    trigger('openClose', [
      state('true', style({ height: '*' })),
      state('false', style({ height: '0px' })),
      transition('true => false', animate(100)),
      transition('false => true', animate(300))
    ])
  ]
})
export class DeveloperPassword {
  @HostBinding('@routeAnimation') routeAnimation = true
  constructor(private api: Api, private snackBar: MatSnackBar, private router: Router, private dialog: MatDialog) {
  }
  public showLoading: boolean = false
  public showPassCard: boolean = false
  succInfo = { address: '', baseCode: '', code: '' }
  private readonly localStorageKey = 'hc'
  @ViewChild(FormGroupDirective) passwordFormDirective
  @ViewChild('card') card
  public passwordForm = new FormGroup({
    address: new FormControl('', [
      Validators.required
    ], (control) => {
      const a = base58
      try {
        if (base58.decode(control.value).slice(1).length != 24) {
          return Promise.resolve({ format: true })
        }
      } catch (e) {
        return Promise.resolve({ format: true })
      }
      return Promise.resolve(null)
    }),
    baseCode: new FormControl('', [
      Validators.required
    ], (control) => {
      if (this.getHistoryCode().includes(control.value)) {
        return Promise.resolve({ used: true })
      }
      return Promise.resolve(null)
    })
  })
  public code: string = ''
  generatorPassword() {
    if (this.passwordForm.status === 'INVALID') {
      return
    }
    this.showPassCard = false
    this.showLoading = true
     setTimeout(async () => {
       try {
         const { address, baseCode } = this.passwordForm.value
         // const data = new TextEncoder().encode(baseCode + address)
         // const res = await crypto.subtle.digest('SHA-256', data)
         // const ssss = base58.encode(new Uint8Array(res)).slice(0, 6)
         const aaaa = sha256(baseCode + address).toString().match(/../g).map(a=>parseInt(a,16))
         this.code = base58.encode(aaaa).slice(0, 6)
         // console.log(this.code, ssss)
         this.setHistoryCode(address, baseCode)
         this.resetForm()
         this.succInfo = {
           address,
           baseCode,
           code: this.code
         }
         this.showPassCard = true
         this.snackBar.open('口令生成成功', '关闭', { duration: 2000 })
         setTimeout(() => {
           this.card.nativeElement.scrollIntoView()
         }, 300)
       } catch (e) {
         this.snackBar.open('口令生成失败', '关闭', { duration: 2000 })
         console.log(e)
       } finally {
         this.showLoading = false
       }
     }, 101)
  }
  getHistoryCode() {
    const list = localStorage.getItem(this.localStorageKey)
    if (list) {
      return list.split(',')
    }
    return []
  }
  setHistoryCode(address: string, code: string) {
    const oldCodeList = this.getHistoryCode()
    localStorage.setItem(this.localStorageKey, oldCodeList.join(',') + ',' + code)
  }
  closePassCard() {
    this.showPassCard = false
  }
  resetForm() {
    setTimeout(() => this.passwordFormDirective.resetForm())
  }
  copy(code: string) {
    try {
      navigator.clipboard.writeText(code)
      this.snackBar.open('口令已复制', '关闭', { duration: 2000 })
    } catch (e) {
      console.log(e)
    }
  }
}
