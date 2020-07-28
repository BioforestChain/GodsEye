import { Injectable } from '@angular/core'
import { MatDialog, MatDialogConfig, MatDialogRef } from '@angular/material/dialog'
import { FloatingConfirmDialog, FloatingConfirmDialogConfig } from '@components/floating-confirm-dialog/floating-confirm-dialog'
import { RegularConfirmDialog, RegularConfirmDialogConfig } from '@components/regular-confirm-dialog/regular-confirm-dialog'

export class ConfirmDialogRef<T> {
  constructor(private ref: MatDialogRef<T, any>) {}
  afterClosed() {
    return this.ref.afterClosed()
  }
  afterOpened() {
    return this.ref.afterOpened()
  }
  backdropClick() {
    return this.ref.backdropClick()
  }
  addPanelClass(classes: string | string[]) {
    return this.ref.addPanelClass(classes)
  }
  removePanelClass(classes: string | string[]) {
    return this.ref.removePanelClass(classes)
  }
  beforeClosed() {
    return this.ref.beforeClosed()
  }
  close() {
    return this.ref.close()
  }
  getState() {
    return this.ref.getState()
  }
  keyDownEvents() {
    return this.ref.keydownEvents()
  }
  updatePosition() {
    return this.ref.updatePosition()
  }
  updateSize() {
    return this.ref.updateSize()
  }
}
class FloatingConfirmDialogRef extends ConfirmDialogRef<FloatingConfirmDialog> {}
class RegularConfirmDialogRef extends ConfirmDialogRef<RegularConfirmDialog> {}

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
        const ref = this.dialog.open(FloatingConfirmDialog, {
          ...config,
          disableClose: true,
          //panelClass: 'mat-dialog-container-customized',
          data: data.floatConfig,
        })
        return new FloatingConfirmDialogRef(ref)
      }
      case 'regular': {
        const ref = this.dialog.open(RegularConfirmDialog, {
          ...config,
          disableClose: true,
          //panelClass: 'mat-dialog-container-customized',
          data: data.regularConfig,
        })
        return new RegularConfirmDialogRef(ref)
      }
    }
  }
}
