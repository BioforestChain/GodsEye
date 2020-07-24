import { Component, Inject } from '@angular/core'
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog'

import './confirm-dialog.scss'
export interface ConfirmDialogAction {
  text: string
  action: () => void
}
export interface ConfirmDialogConfig {
  title: string
  content: string
  showClose?: boolean
  actions: ConfirmDialogAction[]
}
/**
 * 
 * GodEye universal dialog
 * 
 * Example usage: 
 * 
 * ```
 * const d = this.dialog.open(ConfirmDialog,{
      data:{
        title:'xxx',content:'xxx',
        actions:[{
          text:'xxx',
          action:()=>{
              d.close()
          }}
        ]
      }
    })
 * ```
 */
@Component({
  selector: 'confirm-dialog',
  templateUrl: 'confirm-dialog.html',
})
export class ConfirmDialog {
  constructor(
    public dialogRef: MatDialogRef<ConfirmDialog>,
    @Inject(MAT_DIALOG_DATA)
    public data: ConfirmDialogConfig
  ) {}
  get showClose() {
    if (this.data.showClose === undefined) {
      return true
    }
    return this.data.showClose
  }
  handleClick(a: ConfirmDialogAction) {
    this.dialogRef.close()
    a.action()
  }
  handleClose() {
    this.dialogRef.close()
  }
}
