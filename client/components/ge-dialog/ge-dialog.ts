import { Component, Inject } from '@angular/core'
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog'

import './ge-dialog.scss'
interface IDialogAction {
  text: string
  action: () => void
  focusInitial: boolean
}
/**
 * 
 * GodEye universal dialog
 * 
 * Example usage: 
 * 
 * ```
 * const d = this.dialog.open(GeDialog,{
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
  selector: 'ge-dialog',
  templateUrl: 'ge-dialog.html',
})
export class GeDialog {
  constructor(
    public dialogRef: MatDialogRef<GeDialog>,
    @Inject(MAT_DIALOG_DATA)
    public data: {
      title: string
      content: string
      actions: IDialogAction[]
    }
  ) {}
  close(status) {
    this.dialogRef.close(status)
  }
}
