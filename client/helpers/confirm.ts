import { Injectable } from '@angular/core'
import { MatDialog, MatDialogConfig, MatDialogRef } from '@angular/material/dialog'
import { ConfirmDialog, ConfirmDialogConfig } from '@components/confirm-dialog/confirm-dialog'

export class DialogRef {
  constructor(private ref: MatDialogRef<ConfirmDialog, any>) {}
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

@Injectable()
export class Confirm {
  constructor(private dialog: MatDialog) {}
  open(data: ConfirmDialogConfig, config?: MatDialogConfig<any>) {
    const ref = this.dialog.open(ConfirmDialog, {
      ...config,
      disableClose:true,
      //panelClass: 'mat-dialog-container-customized',
      data,
    })
    return new DialogRef(ref)
  }
}
