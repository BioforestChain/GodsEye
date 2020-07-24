import { Injectable } from '@angular/core'
import { MatSnackBar, MatSnackBarConfig, MatSnackBarRef } from '@angular/material/snack-bar'
import { ISnackBar } from '@components/i-snackbar/i-snackbar'

export class SnackBarRef {
  constructor(private ref: MatSnackBarRef<any>) {}
  afterDismissed() {
    return this.ref.afterDismissed()
  }
  afterOpened() {
    return this.ref.afterOpened()
  }
  dismiss() {
    return this.ref.dismiss()
  }
}

@Injectable()
export class SnackBar {
  constructor(private snackBar: MatSnackBar) {}
  info(message: string, config?: MatSnackBarConfig<any>) {
    return this.open(message, 'info', config)
  }
  error(message: string, config?: MatSnackBarConfig<any>) {
    return this.open(message, 'close', config)
  }
  success(message: string, config?: MatSnackBarConfig<any>) {
    return this.open(message, 'done', config)
  }
  open(message: string, icon: string, config?: MatSnackBarConfig<any>) {
    if (!config) {
      config = {}
    }
    if (!config.duration) {
      config.duration = 1000
    }
    const ref = this.snackBar.openFromComponent(ISnackBar, {
      ...config,
      horizontalPosition: 'center',
      verticalPosition: 'top',
      panelClass: 'mat-snackbar-container-customized',
      data: { icon, message },
    })
    return new SnackBarRef(ref)
  }
}
