import { Component, Inject } from '@angular/core'
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog'

import './floating-confirm-dialog.scss'
export interface FloatingConfirmDialogAction {
  text: string
  action: () => void
}
export interface FloatingConfirmDialogConfig {
  title: string
  content: string
  showClose?: boolean
  actions: FloatingConfirmDialogAction[]
}
/**
 * 
 * GodEye universal dialog
 * 
 * Example usage: 
 * 
 * ```
 * const d = this.dialog.open(FloatingConfirmDialog,{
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
  selector: 'floating-confirm-dialog',
  templateUrl: 'floating-confirm-dialog.html',
})
export class FloatingConfirmDialog {
  constructor(
    public dialogRef: MatDialogRef<FloatingConfirmDialog>,
    @Inject(MAT_DIALOG_DATA)
    public data: FloatingConfirmDialogConfig
  ) {}
  get showClose() {
    if (this.data.showClose === undefined) {
      return true
    }
    return this.data.showClose
  }
  handleClick(a: FloatingConfirmDialogAction) {
    this.dialogRef.close()
    a.action()
  }
  handleClose() {
    this.dialogRef.close()
  }
}
