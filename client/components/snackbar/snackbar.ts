import { Component, Injectable } from '@angular/core'
import { MatSnackBar } from '@angular/material/snack-bar'
import { GeSnackbar } from '@components/ge-snackbar/ge-snackbar'

interface ISnackbarConfig {
  duration?: number
}
@Component({})
@Injectable()
export class Snackbar {
  constructor(private snackBar: MatSnackBar) {}
  show(message: string, icon: string, opts?: ISnackbarConfig) {
    let duration = 1000
    if (opts && opts.duration) {
      duration = opts.duration
    }
    this.snackBar.openFromComponent(GeSnackbar, {
      horizontalPosition: 'center',
      verticalPosition: 'top',
      duration,
      data: { icon, message },
    })
  }
}
