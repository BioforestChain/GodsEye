import { Injectable } from '@angular/core'
import { MatDialog, MatDialogConfig, MatDialogRef } from '@angular/material/dialog'
import { FloatingConfirmDialog, FloatingConfirmDialogConfig } from '@components/floating-confirm-dialog/floating-confirm-dialog'
import { RegularConfirmDialog, RegularConfirmDialogConfig } from '@components/regular-confirm-dialog/regular-confirm-dialog'

interface ConfirmConfig {
  // 'float' 就是关闭按钮在底下的， 'regular'就是常规对话框
  style: 'float' | 'regular'
  floatConfig?: FloatingConfirmDialogConfig
  regularConfig?: RegularConfirmDialogConfig
}

@Injectable()
export class Confirm {
  constructor(private dialog: MatDialog) {}
  open(data: ConfirmConfig, config?: MatDialogConfig<any>) {
    switch (data.style) {
      case 'float': {
        return this.dialog.open(FloatingConfirmDialog, {
          ...config,
          disableClose: true,
          //panelClass: 'mat-dialog-container-customized',
          data: data.floatConfig,
        })
      }
      case 'regular': {
        return this.dialog.open(RegularConfirmDialog, {
          ...config,
          disableClose: true,
          //panelClass: 'mat-dialog-container-customized',
          data: data.regularConfig,
        })
      }
    }
  }
}
