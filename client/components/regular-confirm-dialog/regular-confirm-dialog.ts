import { Component, Inject } from '@angular/core'
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog'

import './regular-confirm-dialog.scss'
export interface RegularConfirmDialogAction {
  text: string
  highlight?: boolean
  action: () => void
}
export interface RegularConfirmDialogConfig {
  title: string
  content: string
  actions: RegularConfirmDialogAction[]
}
/**
 * 
 * GodEye universal dialog
 * 
 * Example usage: 
 * 
 * ```
 * const d = this.dialog.open(RegularConfirmDialog,{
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
  selector: 'regular-confirm-dialog',
  templateUrl: 'regular-confirm-dialog.html',
})
export class RegularConfirmDialog {
  constructor(
    public dialogRef: MatDialogRef<RegularConfirmDialog>,
    @Inject(MAT_DIALOG_DATA)
    public data: RegularConfirmDialogConfig
  ) {}
  handleClick(a: RegularConfirmDialogAction) {
    this.dialogRef.close()
    a.action()
  }
  handleClose() {
    this.dialogRef.close()
  }
}
