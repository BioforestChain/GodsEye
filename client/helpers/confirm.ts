import { Injectable } from '@angular/core'
import { MatDialog, MatDialogConfig } from '@angular/material/dialog'
import { ConfirmDialog, ConfirmDialogData } from '@components/confirm-dialog/confirm-dialog'

@Injectable()
export class Confirm {
  constructor(private dialog: MatDialog) {}
  open(data: ConfirmDialogData, config: MatDialogConfig = { disableClose: true }) {
    return this.dialog.open(ConfirmDialog, {
      ...config,
      //panelClass: 'mat-dialog-container-customized',
      data: data,
    })
  }
}
