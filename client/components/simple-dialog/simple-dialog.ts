import { Component, Inject } from '@angular/core'
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog'

import './simple-dialog.scss'
@Component({
  selector: 'simple-dialog',
  templateUrl: 'simple-dialog.html',
})
export class SimpleDialog {
  constructor(
    public dialogRef: MatDialogRef<SimpleDialog>,
    @Inject(MAT_DIALOG_DATA) public data: {
      title: string,
      content: string,
      btn1: string,
      btn2: string
    },
  ) {}
  ngOnInit() {
  }
  public defaultContent = '确定吗？'
  public defaultBtn1 = '确定'
  public defaultBtn2 = '取消'
  close(status) {
    this.dialogRef.close(status)
  }
}
