import { Component, Inject } from '@angular/core'
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog'

import './confirm-dialog.scss'

export interface ConfirmDialogData {
  type: 'float' | 'regular'
  title?: string
  content: string
  showClose?: boolean,
  btn1?: string
  btn2?: string
}

@Component({
  selector: 'confirm-dialog',
  templateUrl: 'confirm-dialog.html',
})
export class ConfirmDialog {
  constructor(
    public dialogRef: MatDialogRef<ConfirmDialog>,
    @Inject(MAT_DIALOG_DATA) public data: ConfirmDialogData,
  ) {
    if (!this.data.content) this.data.content = '确定吗？'
    if (!this.data.btn1) this.data.btn1 = '确定'
    if (!this.data.btn2) this.data.btn2 = '取消'
  }
  close(status = false) {
    this.dialogRef.close(status)
  }
}
